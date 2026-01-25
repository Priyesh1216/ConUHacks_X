from services.ai_matching import find_best_matches
from fastapi import APIRouter, HTTPException, status, Query
from models.items import Inquiry, InventoryItem
from pydantic import BaseModel
from database.db import database
from typing import List, Optional
from bson import ObjectId
from bson import ObjectId
from database.gridfs import gridfs_bucket
from services.image_keywords import generate_image_keywords
from services.ai_matching import find_best_matches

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
        "date_lost": item.get("date_lost"),
        "date_found": item.get("date_found"),
        "location": item.get("location") or item.get("location_found"),
        "status": item.get("status"),
        "storage_bin": item.get("storage_bin"),
        "photo_url": item.get("photo_url"),
        "keywords": item.get("image_keywords", []),
        "confidence": item.get("confidence_score", 0),
        "created_at": item.get("created_at")
    }


def normalize_keywords(keywords: list[str]) -> list[str]:
    cleaned = []
    seen = set()
    for k in keywords or []:
        k2 = k.strip().lower()
        if k2 and k2 not in seen:
            seen.add(k2)
            cleaned.append(k2)
    return cleaned


def extract_image_id(photo_url: str) -> str | None:
    if not photo_url:
        return None
    s = photo_url.strip()

    # supports "abc123..." or "/images/abc123..."
    if ObjectId.is_valid(s):
        return s

    marker = "/images/"
    if marker in s:
        possible = s.split(marker, 1)[1].split("?", 1)[0].split("/", 1)[0]
        if ObjectId.is_valid(possible):
            return possible

    return None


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
        inquiries.append(item_helper(inquiry))
    return inquiries


class StatusUpdate(BaseModel):
    status: str

@router.put("/inquiries/{inquiry_id}/status", response_description="Update inquiry status")
async def update_inquiry_status(inquiry_id: str, status_update: StatusUpdate):
    if not ObjectId.is_valid(inquiry_id):
        raise HTTPException(status_code=400, detail="Invalid Inquiry ID")

    result = await inquiries_collection.update_one(
        {"_id": ObjectId(inquiry_id)},
        {"$set": {"status": status_update.status}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Inquiry not found")

    return {"message": "Status updated successfully", "id": inquiry_id, "new_status": status_update.status}

# --- INVENTORY ENDPOINTS ---


@router.post("/inventory", response_description="Add item to inventory", response_model=InventoryItem)
async def add_inventory_item(item: InventoryItem):
    item_dict = item.dict()

    image_id = extract_image_id(item_dict.get("photo_url") or "")
    if image_id:
        try:
            grid_out = await gridfs_bucket.open_download_stream(ObjectId(image_id))

            # ✅ 1) try to reuse keywords already stored during /images/upload
            existing = []
            if grid_out.metadata:
                existing = grid_out.metadata.get("keywords", []) or []

            if existing:
                item_dict["image_keywords"] = normalize_keywords(existing)
            else:
                # ✅ 2) fallback: generate now if metadata didn't have them
                image_bytes = await grid_out.read()
                keywords = await generate_image_keywords(image_bytes)
                item_dict["image_keywords"] = normalize_keywords(keywords)

        except Exception:
            item_dict["image_keywords"] = []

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


@router.post("/match/{inquiry_id}")
async def match_item(
    inquiry_id: str,
    sort_by: Optional[str] = Query(
        "combined", description="Sort method: 'keywords', 'semantic', or 'combined'")
):
    if not ObjectId.is_valid(inquiry_id):
        raise HTTPException(status_code=400, detail="Invalid Inquiry ID")

    inquiry = await inquiries_collection.find_one({"_id": ObjectId(inquiry_id)})
    if not inquiry:
        raise HTTPException(status_code=404, detail="Inquiry not found")

    query_text = f"{inquiry.get('item_name')} {inquiry.get('description', '')}"

    inventory_items = []
    candidates_text = []
    candidates_keywords = []

    async for item in inventory_collection.find():
        inventory_items.append(item_helper(item))
        keywords = " ".join(item.get("image_keywords") or [])
        text = f"{item.get('item_name')} {item.get('description', '')} {keywords}"
        candidates_text.append(text)
        candidates_keywords.append(item.get("image_keywords", []))

    if not candidates_text:
        return []

    if sort_by == "keywords":
        results = find_matches_by_keywords(
            query_text,
            candidates_text,
            candidate_keywords=candidates_keywords
        )
    elif sort_by == "semantic":
        results = find_best_matches(
            query_text,
            candidates_text,
            candidate_keywords=candidates_keywords,
            keyword_weight=0.0000001
        )
    else:
        results = find_best_matches(
            query_text,
            candidates_text,
            candidate_keywords=candidates_keywords,
            keyword_weight=0.0000001
        )

    matched_items = []

    for res in results:
        idx = res["index"]
        score = res["score"]

        item = inventory_items[idx]

        item["confidence"] = res["score"]
        item["semantic_score"] = res.get("semantic_score")
        item["keyword_score"] = res.get("keyword_score")
        item["matched_keywords"] = res.get("matched_keywords", [])

        matched_items.append(item)

    return matched_items



@router.post("/inventory/{item_id}/extract-keywords")
async def extract_keywords_for_item(item_id: str):
    """
    Extract and store keywords for an inventory item from its photo
    """
    if not ObjectId.is_valid(item_id):
        raise HTTPException(status_code=400, detail="Invalid Item ID")

    item = await inventory_collection.find_one({"_id": ObjectId(item_id)})
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")

    photo_url = item.get("photo_url")
    if not photo_url:
        raise HTTPException(status_code=400, detail="Item has no photo")

    # Get image from GridFS
    from database.gridfs import gridfs_bucket
    try:
        grid_out = await gridfs_bucket.open_download_stream(ObjectId(photo_url))
        image_bytes = await grid_out.read()
    except Exception as e:
        raise HTTPException(
            status_code=404, detail=f"Image not found: {str(e)}")

    # Extract keywords using AI
    from services.keyword_extraction import extract_keywords_from_image
    keywords_str = await extract_keywords_from_image(image_bytes)
    keywords_list = [k.strip() for k in keywords_str.split(',') if k.strip()]

    # Update item with keywords
    await inventory_collection.update_one(
        {"_id": ObjectId(item_id)},
        {"$set": {"image_keywords": normalize_keywords(keywords_list)}}
    )

    return {
        "item_id": item_id,
        "keywords": keywords_list,
        "message": "Keywords extracted and stored successfully"
    }


def extract_image_id(photo_url: str) -> str | None:
    """
    Accepts:
      - "<objectid>"
      - "/images/<objectid>"
      - "http://host/images/<objectid>"
    Returns the objectid string or None.
    """
    if not photo_url:
        return None

    candidate = photo_url.strip()

    # case 1: looks like an ObjectId directly
    if ObjectId.is_valid(candidate):
        return candidate

    # case 2: contains /images/<id>
    marker = "/images/"
    if marker in candidate:
        possible = candidate.split(marker, 1)[1].split("?", 1)[
            0].split("/", 1)[0]
        if ObjectId.is_valid(possible):
            return possible

    return None


# routes/items.py

def normalize_keywords(keywords: list[str]) -> list[str]:
    cleaned = []
    seen = set()

    for k in keywords or []:
        k2 = k.strip().lower()
        if k2 and k2 not in seen:
            seen.add(k2)
            cleaned.append(k2)

    return cleaned
