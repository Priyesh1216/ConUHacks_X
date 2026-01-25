from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from bson import ObjectId
from database.gridfs import gridfs_bucket

router = APIRouter(prefix="/images", tags=["Images"])

@router.post("/upload")
async def upload_image(file: UploadFile = File(...)):
    if file.content_type not in ["image/jpeg", "image/png"]:
        raise HTTPException(status_code=400, detail="Invalid image type")

    file_id = await gridfs_bucket.upload_from_stream(
        file.filename,
        await file.read(),
        metadata={"content_type": file.content_type}
    )

    return {"image_id": str(file_id)}

@router.get("/{image_id}")
async def get_image(image_id: str):
    if not ObjectId.is_valid(image_id):
        raise HTTPException(status_code=400, detail="Invalid image ID")

    grid_out = await gridfs_bucket.open_download_stream(ObjectId(image_id))

    return StreamingResponse(
        grid_out,
        media_type=grid_out.metadata.get("content_type", "image/jpeg")
    )