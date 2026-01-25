from motor.motor_asyncio import AsyncIOMotorGridFSBucket
from database.db import database

gridfs_bucket = AsyncIOMotorGridFSBucket(database)