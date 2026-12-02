"""Settings read from environment variables or backend/.env."""

from functools import cache
from pathlib import Path
from typing import Literal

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

    # What the grader sees. "retrieve" sends the chunks found by searching for each requirement;
    # "full" sends the whole record and skips the search (fine while the record is small).
    evidence_mode: Literal["retrieve", "full"] = "full"

    # How evidence is picked for each requirement (evidence_mode="retrieve"). "similarity" takes the k closest chunks;
    # "mmr" (maximal marginal relevance) takes close chunks that also differ from each other.
    retrieval_mode: Literal["similarity", "mmr"] = "similarity"
    # Chunks retrieved per requirement.
    evidence_k: int = 6
    # MMR trade-off: 1.0 is pure relevance (same as similarity), 0.0 is pure diversity.
    mmr_lambda: float = 0.5

    # Fit checks allowed per client IP in any rolling hour (each one costs 2 model requests).
    fit_checks_per_hour: int = 5

    # Stay under the free tier's requests-per-minute limit.
    llm_requests_per_minute: int = 10

    # Where the career record's YAML lives. Unset means the repo's record/ folder; set it when the
    # backend runs without the rest of the repo.
    record_dir: Path | None = None

    # Origins allowed to call the API from a browser.
    cors_origins: list[str] = ["http://localhost:5173"]

    # Cloudflare Turnstile secret for the widget the site uses. Unset means the fit check and the
    # contact form refuse every request. Local dev: the always-pass test secret in .env.example.
    turnstile_secret_key: SecretStr = SecretStr("")

    # Cloudflare Email Service (REST API) for the contact form. The token needs Email Sending: Edit.
    cloudflare_account_id: str = ""
    cloudflare_email_token: SecretStr = SecretStr("")
    # Where contact messages go, and who they come from (a domain onboarded for Email Sending).
    contact_to: str = "contact@tomasagata.dev"
    contact_from: str = "noreply@tomasagata.dev"
    contact_from_name: str = "tomasagata.dev contact form"
    # Base URL of the site, for fit report links in contact emails.
    site_url: str = "https://tomasagata.dev"

    # Contact emails sent per minute across all visitors: a hard cap on what the form can send.
    contact_emails_per_minute: int = 2
    # Contact messages allowed per client IP in any rolling hour.
    contact_messages_per_ip_per_hour: int = 3


@cache
def get_settings() -> Settings:
    return Settings()
