"""Postgres connection. pgvector is an extension that adds a `vector` column type and
distance operators (`<=>` is cosine distance) to ordinary Postgres."""

from functools import cache

from sqlalchemy import Engine, create_engine, text

from backend.config import get_settings


@cache
def get_engine() -> Engine:
    return create_engine(get_settings().database_url)


def ensure_extension() -> str:
    """Enable pgvector if needed and return its version."""
    with get_engine().begin() as conn:
        conn.execute(text("CREATE EXTENSION IF NOT EXISTS vector"))
        return conn.execute(
            text("SELECT extversion FROM pg_extension WHERE extname = 'vector'")
        ).scalar_one()
