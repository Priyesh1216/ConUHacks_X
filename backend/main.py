import os
from dotenv import load_dotenv
from openai import OpenAI
from fastapi import FastAPI
from contextlib import asynccontextmanager
from routes.users import router as auth_router
from database import database, test_connection
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import base64

# Load environment variables
load_dotenv() 

# FastAPI setup
@asynccontextmanager
async def lifespan(app: FastAPI):
    await test_connection()
    yield

app = FastAPI(lifespan=lifespan)
app.include_router(auth_router)

app = FastAPI(
    title="My API",
    description="API description"
)

@app.get("/")
def read_root():
    return {"message": "Hello World"}

# OpenAI client
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# Read image and convert to base64
image_path = input("Image path: ")
with open(image_path, "rb") as image_file:
    image_base64 = base64.b64encode(image_file.read()).decode("utf-8")

# Generate keywords from image using OpenAI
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

# Extract keyword text
keywords = response.choices[0].message.content
keyword_text = " ".join(k.strip() for k in keywords.split(","))

# Define multiple target texts to compare against
target_texts = [
    "blue arduino circuit board for electronics projects",
    "red raspberry pi for DIY electronics",
    "green LED light panel",
    "microcontroller for robotics kit"
]

# Load sentence transformer model
model = SentenceTransformer("all-MiniLM-L6-v2")

# Encode keywords and all target texts
embeddings = model.encode([keyword_text] + target_texts)

# Compute cosine similarities
similarities = cosine_similarity([embeddings[0]], embeddings[1:])[0]

# Combine target texts and similarity scores
results = list(zip(target_texts, similarities))

# Sort by similarity (highest first)
results.sort(key=lambda x: x[1], reverse=True)

# Print results
print("\nKeyword text:", keyword_text)
print("\nSimilarity scores:")
for text, score in results:
    print(f"{score:.3f} — {text}")