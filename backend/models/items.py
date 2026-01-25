from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime, date


class Inquiry(BaseModel):
    item_name: str
    description: str
    date_lost: Optional[str] = None
    location: Optional[str] = None
    status: str = "Pending"  # Pending, Under Review, Resolved, No Match
    photo_url: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.now)
    image_keywords: Optional[List[str]] = []

    class Config:
        json_schema_extra = {
            "example": {
                "item_name": "Blue Leather Wallet",
                "description": "Lost near Hall Building",
                "date_lost": "2026-01-24",
                "location": "Hall Building",
                "status": "Pending"
            }
        }

# models/items.py


class InventoryItem(BaseModel):
    item_name: str
    description: Optional[str] = None
    date_found: Optional[str] = None
    location_found: Optional[str] = None
    storage_bin: Optional[str] = None
    finder_name: Optional[str] = None
    photo_url: Optional[str] = None
    image_keywords: Optional[List[str]] = []
    confidence_score: Optional[int] = 0
    status: str = "Unmatched"
    created_at: datetime = Field(default_factory=datetime.now)

    class Config:
        json_schema_extra = {
            "example": {
                "item_name": "Red Scarf",
                "location_found": "Library",
                "storage_bin": "Bin A1",
                "status": "Unmatched"
            }
        }
