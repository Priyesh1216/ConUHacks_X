from motor.motor_asyncio import AsyncIOMotorClient
from pymongo.server_api import ServerApi
import os
from dotenv import load_dotenv

load_dotenv()

uri = os.getenv("MONGODB_URL")
DATABASE_NAME = os.getenv("DATABASE_NAME", "database_name")

# import certifi # Commenting out as we are trying a different approach
client = AsyncIOMotorClient(uri, server_api=ServerApi('1'), tlsAllowInvalidCertificates=True)
database = client[DATABASE_NAME]

users_collection = database["users"]

async def test_connection():
    try:
        await client.admin.command('ping')
        print("Pinged your deployment. You successfully connected to MongoDB!")
    except Exception as e:
        print(e)