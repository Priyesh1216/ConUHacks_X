from fastapi import FastAPI
from contextlib import asynccontextmanager
from routes.users import router as auth_router
from database import database, test_connection

@asynccontextmanager
async def lifespan(app: FastAPI):
    await test_connection()
    yield

app = FastAPI(lifespan=lifespan)
app.include_router(auth_router)

@app.get("/")
async def root():
    return {"message": "Hello World"}