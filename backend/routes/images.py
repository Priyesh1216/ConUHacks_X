from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from bson import ObjectId
from database.gridfs import gridfs_bucket
from services.image_keywords import generate_image_keywords
import io

router = APIRouter(prefix="/images", tags=["Images"])


@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    """Upload an image to GridFS"""
    # Validate content type
    if file.content_type not in ["image/jpeg", "image/png", "image/jpg", "image/webp"]:
        raise HTTPException(
            status_code=400, detail="Invalid image type. Only JPEG, PNG, and WebP are allowed.")

    try:
        # Read file content
        file_content = await file.read()

        # Upload to GridFS
        keywords = await generate_image_keywords(file_content)
        file_id = await gridfs_bucket.upload_from_stream(
            file.filename,
            io.BytesIO(file_content),
            metadata={
                "content_type": file.content_type,
                "filename": file.filename,
                "size": len(file_content),
                "keywords": keywords,
            }
        )

        return {
            "image_id": str(file_id),
            "filename": file.filename,
            "content_type": file.content_type,
            "size": len(file_content),
            "keywords": keywords,
        }

    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to upload image: {str(e)}")


@router.get("/{image_id}")
async def get_image(image_id: str):
    """Retrieve an image from GridFS"""
    # Validate ObjectId
    if not ObjectId.is_valid(image_id):
        raise HTTPException(status_code=400, detail="Invalid image ID format")

    try:
        # Open download stream from GridFS
        grid_out = await gridfs_bucket.open_download_stream(ObjectId(image_id))

        # Read the file content
        file_content = await grid_out.read()

        # Get content type from metadata
        content_type = grid_out.metadata.get(
            "content_type", "image/jpeg") if grid_out.metadata else "image/jpeg"

        # Return as streaming response
        return StreamingResponse(
            io.BytesIO(file_content),
            media_type=content_type,
            headers={
                "Content-Disposition": f'inline; filename="{grid_out.filename}"'
            }
        )

    except Exception as e:
        raise HTTPException(
            status_code=404, detail=f"Image not found: {str(e)}")


@router.delete("/{image_id}")
async def delete_image(image_id: str):
    """Delete an image from GridFS"""
    if not ObjectId.is_valid(image_id):
        raise HTTPException(status_code=400, detail="Invalid image ID format")

    try:
        await gridfs_bucket.delete(ObjectId(image_id))
        return {"message": "Image deleted successfully", "image_id": image_id}

    except Exception as e:
        raise HTTPException(
            status_code=404, detail=f"Image not found: {str(e)}")
