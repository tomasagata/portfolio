"""Embed the career record into the vector store.

Embedding calls count against the free tier, so ingestion only embeds chunks that are new or
changed. Each chunk stores a hash of its text plus the embedding model and size; a chunk whose
hash is unchanged keeps its existing vector. Chunks removed from the YAML are deleted.
"""

import hashlib
from dataclasses import dataclass

from langchain_core.documents import Document
from sqlalchemy import text

from backend.config import get_settings
from backend.db import get_engine
from backend.rag.store import TABLE, ensure_table, get_store
from backend.record.loader import load_record, to_documents


@dataclass
class IngestStats:
    total: int
    embedded: int
    unchanged: int
    deleted: int


def content_hash(doc: Document, model: str, dim: int) -> str:
    """Changes when the text or the embedding model or size changes, so any of those re-embeds."""
    return hashlib.sha256(f"{model}|{dim}|{doc.page_content}".encode()).hexdigest()


def plan_changes(
    docs: list[Document], existing: dict[str, str]
) -> tuple[list[Document], list[str]]:
    """Return (chunks to embed, ids to delete), given the stored id -> hash map."""
    to_embed = [d for d in docs if existing.get(d.id) != d.metadata["content_hash"]]
    current = {d.id for d in docs}
    to_delete = sorted(i for i in existing if i not in current)
    return to_embed, to_delete


def ingest(rebuild: bool = False) -> IngestStats:
    settings = get_settings()
    docs = to_documents(load_record())
    for doc in docs:
        doc.metadata["content_hash"] = content_hash(doc, settings.embed_model, settings.embed_dim)

    ensure_table(rebuild)
    with get_engine().connect() as conn:
        rows = conn.execute(text(f'SELECT langchain_id, content_hash FROM "{TABLE}"'))
        existing = {str(row_id): row_hash for row_id, row_hash in rows}

    to_embed, to_delete = plan_changes(docs, existing)
    store = get_store()
    if to_embed:
        # One batched embedding request, then one upsert per chunk (ON CONFLICT DO UPDATE).
        store.add_documents(to_embed, ids=[d.id for d in to_embed])
    if to_delete:
        store.delete(to_delete)

    return IngestStats(
        total=len(docs),
        embedded=len(to_embed),
        unchanged=len(docs) - len(to_embed),
        deleted=len(to_delete),
    )
