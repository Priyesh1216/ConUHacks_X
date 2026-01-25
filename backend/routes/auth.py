from fastapi import APIRouter, HTTPException, status, Depends
from models.user import UserCreate, UserLogin, User, Token, UserInDB
from database.db import database
from auth.security import get_password_hash, verify_password, create_access_token
from datetime import timedelta, datetime

router = APIRouter()
users_collection = database["users"]

# Helper
def user_helper(user) -> dict:
    return {
        "id": str(user["_id"]),
        "email": user["email"],
        "username": user.get("username"),
        "role": user.get("role", "user"),
        "created_at": user.get("created_at")
    }

@router.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
async def register(user: UserCreate):
    # Check if user exists
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Create User
    hashed_password = get_password_hash(user.password)
    new_user = UserInDB(**user.dict(), hashed_password=hashed_password)
    
    result = await users_collection.insert_one(new_user.dict())
    created_user = await users_collection.find_one({"_id": result.inserted_id})
    
    return user_helper(created_user)

@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin):
    user = await users_collection.find_one({"email": user_credentials.email})
    
    if not user or not verify_password(user_credentials.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Generate Token
    access_token_expires = timedelta(hours=24) # 1 day for demo
    access_token = create_access_token(
        data={"sub": user["email"], "role": user.get("role", "user")},
        expires_delta=access_token_expires
    )
    
    return {
        "access_token": access_token, 
        "token_type": "bearer",
        "role": user.get("role", "user")
    }
