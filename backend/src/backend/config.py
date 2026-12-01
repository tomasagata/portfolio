"""Settings read from environment variables or backend/.env."""

from functools import cache

from pydantic import SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Google AI Studio key: https://aistudio.google.com/apikey
    google_api_key: SecretStr = SecretStr("")

    # SQLAlchemy URL. "+psycopg" picks the psycopg 3 driver.
    database_url: str = "postgresql+psycopg://portfolio:portfolio@localhost:5432/portfolio"

    # Gemini model ids change often; override them in .env instead of editing code.
    chat_model: str = "gemini-flash-latest"
    # Used when chat_model is overloaded (HTTP 503). Leave empty to disable.
    chat_fallback_model: str = "gemini-flash-lite-latest"
    embed_model: str = "gemini-embedding-001"
    # 768 instead of the default 3072: pgvector's HNSW index supports at most 2000 dimensions.
    embed_dim: int = 768

    # Stay under the free tier's requests-per-minute limit.
    llm_requests_per_minute: int = 10

    # Origins allowed to call the API from a browser.
    cors_origins: list[str] = ["http://localhost:5173"]


@cache
def get_settings() -> Settings:
    return Settings()
