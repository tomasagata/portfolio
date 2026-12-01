"""Similarity search over the career record.

The query is embedded (as RETRIEVAL_QUERY) and compared with every chunk by cosine distance:
0 means pointing the same way, 2 means opposite. We report similarity = 1 - distance, so 1.0 is
a perfect match. With a few dozen rows Postgres compares against all of them, which is exact;
an HNSW index only pays off with many thousands of rows, and it trades exactness for speed.
"""

from dataclasses import dataclass

from langchain_core.documents import Document

from backend.llm import embed_queries
from backend.rag.store import get_store


@dataclass
class Hit:
    document: Document
    similarity: float


def search(
    query: str, k: int = 5, kind: str | None = None, min_similarity: float = 0.0
) -> list[Hit]:
    """Top-k chunks for `query`, optionally only one kind (result, job, skill, app, ...)."""
    results = get_store().similarity_search_with_score(
        query, k=k, filter={"kind": kind} if kind else None
    )
    hits = [Hit(doc, 1 - distance) for doc, distance in results]
    return [h for h in hits if h.similarity >= min_similarity]


def search_many(queries: list[str], k: int = 4) -> list[list[Hit]]:
    """Top-k chunks for each query, embedding all queries in a single request."""
    store = get_store()
    return [
        [
            Hit(doc, 1 - distance)
            for doc, distance in store.similarity_search_with_score_by_vector(v, k=k)
        ]
        for v in embed_queries(queries)
    ]
