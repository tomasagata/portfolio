"""The vector store: a Postgres table with one row per chunk.

Columns: langchain_id (the chunk id), content (the text), embedding (vector(768)),
kind / job_id / content_hash (metadata columns, filterable), langchain_metadata (the rest, JSON).
"""

from functools import cache

from langchain_postgres import Column, PGEngine, PGVectorStore
from sqlalchemy import inspect

from backend.config import get_settings
from backend.db import ensure_extension, get_engine
from backend.llm import get_embeddings

TABLE = "record_chunks"

# Only dedicated columns can be used in search filters; everything else goes into the JSON column.
METADATA_COLUMNS = [
    Column("kind", "TEXT", nullable=False),
    Column("job_id", "TEXT"),
    Column("content_hash", "TEXT", nullable=False),
]


@cache
def get_pg_engine() -> PGEngine:
    return PGEngine.from_connection_string(get_settings().database_url)


def ensure_table(rebuild: bool = False) -> None:
    """Create the chunks table. `rebuild` drops it first, which is needed when the embedding
    size changes: vectors of different sizes can't share a column."""
    ensure_extension()
    if not rebuild and inspect(get_engine()).has_table(TABLE):
        return
    get_pg_engine().init_vectorstore_table(
        TABLE,
        vector_size=get_settings().embed_dim,
        metadata_columns=METADATA_COLUMNS,
        # The default id column is a UUID; ours are readable ids like "uva-telemetry" that the
        # fit report cites, so store them as text.
        id_column=Column("langchain_id", "TEXT", nullable=False),
        overwrite_existing=rebuild,
    )


@cache
def get_store() -> PGVectorStore:
    return PGVectorStore.create_sync(
        get_pg_engine(),
        get_embeddings(),
        TABLE,
        metadata_columns=[c.name for c in METADATA_COLUMNS],
    )
