import os
from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import test_connection
from routes.items import router as items_router

load_dotenv() 

# FastAPI setup
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Test DB connection
    await test_connection()
    yield
    # Shutdown logic (if any)

app = FastAPI(
    title="SecureFind Enterprise API",
    description="Backend API for Lost & Found System",
    lifespan=lifespan
)

# CORS Middleware (Allow Frontend Access)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000", # Just in case
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routes.items import router as items_router
from routes.auth import router as auth_router

# ... (Previous code)

# Include Routers
# Include Routers
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(items_router, tags=["Items"])

@app.get("/")
def read_root():
    return {"message": "SecureFind Enterprise API is running", "status": "operational"}