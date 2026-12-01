"""The only provider-specific file: swap Gemini for another model by changing these two factories."""

from functools import cache

from langchain_core.language_models import BaseChatModel, LanguageModelInput
from langchain_core.rate_limiters import InMemoryRateLimiter
from langchain_core.runnables import Runnable
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from pydantic import BaseModel, SecretStr

from backend.config import get_settings


def _api_key() -> SecretStr:
    key = get_settings().google_api_key
    if not key.get_secret_value():
        raise RuntimeError(
            "GOOGLE_API_KEY is empty. Set it in backend/.env "
            "(get one at https://aistudio.google.com/apikey)."
        )
    return key


@cache
def _rate_limiter() -> InMemoryRateLimiter:
    # Shared by every chat model, since the free tier limit is per key.
    return InMemoryRateLimiter(requests_per_second=get_settings().llm_requests_per_minute / 60)


@cache
def get_chat_model(model: str | None = None, max_retries: int = 6) -> BaseChatModel:
    return ChatGoogleGenerativeAI(
        model=model or get_settings().chat_model,
        google_api_key=_api_key(),
        # Grading should be repeatable, not creative.
        temperature=0,
        # Attempts in total, including the first one (1 means no retries).
        max_retries=max_retries,
        rate_limiter=_rate_limiter(),
    )


def structured_model[T: BaseModel](schema: type[T]) -> Runnable[LanguageModelInput, T]:
    """A chat model that must answer in `schema`. If the main model is unavailable (the free
    tier returns 503 at busy times), the same request goes to the fallback model."""
    settings = get_settings()
    fallback = settings.chat_fallback_model
    if not fallback or fallback == settings.chat_model:
        return get_chat_model().with_structured_output(schema)
    primary = get_chat_model(max_retries=2).with_structured_output(schema)
    return primary.with_fallbacks([get_chat_model(fallback).with_structured_output(schema)])


@cache
def get_embeddings() -> GoogleGenerativeAIEmbeddings:
    """Gemini embeddings. Documents are embedded as RETRIEVAL_DOCUMENT and queries as
    RETRIEVAL_QUERY by default, so the two sides of a search line up."""
    settings = get_settings()
    return GoogleGenerativeAIEmbeddings(
        model=settings.embed_model,
        google_api_key=_api_key(),
        output_dimensionality=settings.embed_dim,
    )


def embed_queries(texts: list[str]) -> list[list[float]]:
    """Embed several search queries in one request (the free tier counts requests, not texts)."""
    return get_embeddings().embed_documents(texts, task_type="RETRIEVAL_QUERY")
