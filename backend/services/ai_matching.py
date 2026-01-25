from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity

model = SentenceTransformer("all-MiniLM-L6-v2")

def find_best_matches(
    query_text: str,
    candidate_texts: list[str],
    candidate_keywords: list[list[str]] | None = None,
    keyword_weight: float = 0.3,
    top_k: int = 10,
):
    """
    Returns results SORTED by highest combined score
    """

    # 1. Encode semantic text
    embeddings = model.encode([query_text] + candidate_texts)
    semantic_scores = cosine_similarity(
        [embeddings[0]],
        embeddings[1:]
    )[0]

    results = []

    # 2. Optional keyword scoring
    query_tokens = set(query_text.lower().split())

    for i, semantic_score in enumerate(semantic_scores):
        keyword_score = 0
        matched_keywords = []

        if candidate_keywords:
            kws = [k.lower() for k in candidate_keywords[i]]
            matched_keywords = list(query_tokens.intersection(kws))
            keyword_score = len(matched_keywords) / max(len(kws), 1)

        combined_score = (
            (1 - keyword_weight) * float(semantic_score)
            + keyword_weight * keyword_score
        )

        results.append({
            "index": i,
            "score": combined_score,
            "semantic_score": float(semantic_score),
            "keyword_score": keyword_score,
            "matched_keywords": matched_keywords
        })

    # ✅ THIS IS THE CRITICAL LINE
    results.sort(key=lambda x: x["score"], reverse=True)

    return results[:top_k]
