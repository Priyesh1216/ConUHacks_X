import asyncio
import os
import base64
from dotenv import load_dotenv
from openai import OpenAI
from fastapi import FastAPI
from contextlib import asynccontextmanager
from routes.users import router as auth_router
from database import database, test_connection
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from datetime import datetime
from pymongo import MongoClient

load_dotenv()


@asynccontextmanager
async def lifespan(app: FastAPI):
    await test_connection()
    yield

app = FastAPI(lifespan=lifespan)
app.include_router(auth_router)

app = FastAPI(
    title="My API",
    description="API description")


@app.get("/")
def read_root():
    return {"message": "Hello World"}


client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

image_path = input("Image path: ")

with open(image_path, "rb") as image_file:
    image_base64 = base64.b64encode(image_file.read()).decode('utf-8')

response = client.chat.completions.create(
    model="gpt-4o-mini",
    messages=[
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": "Generate keywords that describe this item. Limit to physical keywords ONLY. Include: type, color, brand, material, features. Return ONLY comma-separated keywords."
                },
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:image/jpeg;base64,{image_base64}"
                    }
                }
            ]
        }
    ],

    temperature=0.01
)

keywords = response.choices[0].message.content

keyword_text = " ".join(k.strip() for k in keywords.split(","))

target_text = "blue arduino circuit board for electronics projects"

model = SentenceTransformer("all-MiniLM-L6-v2")

embeddings = model.encode([
    keyword_text,
    target_text
])

similarity = cosine_similarity(
    [embeddings[0]],
    [embeddings[1]]
)[0][0]

print(f"\nSimilarity score: {similarity:.3f}")
print("Keyword text:", keyword_text)
print("Target text:", target_text)

sync_client = MongoClient(os.getenv("MONGODB_URL"))
sync_db = sync_client.lost_and_found

document = {
    "filename": os.path.basename(image_path),
    "keywords": keywords,
    "keyword_text": keyword_text,
    "embedding": embeddings[0].tolist(),
    "similarity_score": float(similarity),
    "target_text": target_text,
    "image_base64": image_base64
}

result = sync_db.images.insert_one(document)
