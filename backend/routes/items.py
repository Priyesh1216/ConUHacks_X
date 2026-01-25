from fastapi import APIRouter, HTTPException, status
from models.items import Inquiry, InventoryItem
from database.db import database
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
        "photo_url": item.get("photo_url"),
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

@router.options("/inquiries")  
async def options_inquiries():
    return {}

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

# --- AI MATCHING ---
from services.ai_matching import find_best_matches

@router.post("/match/{inquiry_id}")
async def match_item(inquiry_id: str):
    # 1. Get Inquiry
    if not ObjectId.is_valid(inquiry_id):
        raise HTTPException(status_code=400, detail="Invalid Inquiry ID")
    
    inquiry = await inquiries_collection.find_one({"_id": ObjectId(inquiry_id)})
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")
    
    query_text = f"{inquiry.get('item_name')} {inquiry.get('description', '')}"

    # 2. Get All Inventory
    inventory_items = []
    candidates_text = []
    async for item in inventory_collection.find():
        # Only match against Unmatched/Available items usually, but for demo match all
        inventory_items.append(item_helper(item))
        # Create rich description for matching
        text = f"{item.get('item_name')} {item.get('description', '')} {item.get('brand', '')} {item.get('color', '')}"
        candidates_text.append(text)

    if not candidates_text:
        return {"matches": []}

    # 3. Running Matching
    results = find_best_matches(query_text, candidates_text)

    # 4. Format Response
    matched_items = []
    for res in results:
        idx = res["index"]
        score = res["score"]
        if score > 0.4: # Threshold
            item = inventory_items[idx]
            item["confidence"] = int(score * 100)
            matched_items.append(item)
    
    return matched_items
