from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

model = SentenceTransformer("all-MiniLM-L6-v2")

def find_best_matches(query_text: str, candidates: list, top_k=3):
    embeddings = model.encode([query_text] + candidates)
    similarities = cosine_similarity([embeddings[0]], embeddings[1:])[0]

    results = [
        {"index": i, "score": float(score)}
        for i, score in enumerate(similarities)
    ]

    return sorted(results, key=lambda x: x["score"], reverse=True)[:top_k]