import os
import base64
from openai import OpenAI
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from dotenv import load_dotenv

load_dotenv()

# Initialize AI Components
client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
model = SentenceTransformer("all-MiniLM-L6-v2")

def encode_image(image_path: str):
    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode("utf-8")

def generate_keywords_from_image(image_base64: str):
    """
    Uses OpenAI GPT-4o-mini to generate physical description keywords from an image.
    """
    try:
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
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error generating keywords: {e}")
        return ""

def find_best_matches(query_text: str, candidates: list, top_k=3):
    """
    Compares query_text (e.g. inquiry description) against a list of candidate texts (inventory items).
    Returns top_k matches with scores.
    """
    if not candidates:
        return []

    # Encode query and candidates
    # candidates should be a list of strings (descriptions)
    embeddings = model.encode([query_text] + candidates)
    
    # Compute cosine similarities between query (index 0) and candidates (indices 1..)
    similarities = cosine_similarity([embeddings[0]], embeddings[1:])[0]
    
    # Pair with formatting
    # We assume the caller tracks the original item IDs matching the candidates list order
    results = []
    for idx, score in enumerate(similarities):
        results.append({
            "index": idx,
            "score": float(score)
        })
    
    # Sort by score descending
    results.sort(key=lambda x: x["score"], reverse=True)
    return results[:top_k]
