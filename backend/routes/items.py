from fastapi import APIRouter, HTTPException, status
from models.items import Inquiry, InventoryItem
from database import database
from typing import List
from bson import ObjectId

router = APIRouter()

# Collections
inquiries_collection = database["inquiries"]
inventory_collection = database["inventory"]

# Helper to parse MongoDB ID
def item_helper(item) -> dict:
    return {
        "id": str(item["_id"]),
        "item_name": item["item_name"],
        "description": item.get("description"),
        "date_lost": item.get("date_lost"), # or date_found
        "date_found": item.get("date_found"),
        "location": item.get("location") or item.get("location_found"),
        "status": item.get("status"),
        "storage_bin": item.get("storage_bin"),
        "confidence": item.get("confidence_score", 0),
        "created_at": item.get("created_at")
    }

# --- INQUIRIES ENDPOINTS ---

@router.post("/inquiries", response_description="Add a new inquiry", response_model=Inquiry)
async def create_inquiry(inquiry: Inquiry):
    inquiry_dict = inquiry.dict()
    new_inquiry = await inquiries_collection.insert_one(inquiry_dict)
    created_inquiry = await inquiries_collection.find_one({"_id": new_inquiry.inserted_id})
    return created_inquiry

@router.get("/inquiries", response_description="List all inquiries")
async def list_inquiries():
    inquiries = []
    async for inquiry in inquiries_collection.find():
        # Map to a cleaner format or return raw if compatible
        # For simplicity in this demo, we'll cast ID to string in the frontend or use helper
        # But Pydantic expects strict matching. Let's return list of dicts with str IDs.
        inquiries.append(item_helper(inquiry))
    return inquiries

# --- INVENTORY ENDPOINTS ---

@router.post("/inventory", response_description="Add item to inventory", response_model=InventoryItem)
async def add_inventory_item(item: InventoryItem):
    item_dict = item.dict()
    new_item = await inventory_collection.insert_one(item_dict)
    created_item = await inventory_collection.find_one({"_id": new_item.inserted_id})
    return created_item

@router.get("/inventory", response_description="List inventory items")
async def list_inventory():
    items = []
    async for item in inventory_collection.find():
        items.append(item_helper(item))
    return items
