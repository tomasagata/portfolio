"""The only provider-specific file: swap Gemini for another model by changing these two factories."""

from functools import cache

from langchain_core.embeddings import Embeddings
from langchain_core.language_models import BaseChatModel
from langchain_core.rate_limiters import InMemoryRateLimiter
from langchain_google_genai import ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings
from pydantic import SecretStr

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
def get_chat_model() -> BaseChatModel:
    settings = get_settings()
    return ChatGoogleGenerativeAI(
        model=settings.chat_model,
        google_api_key=_api_key(),
        # Grading should be repeatable, not creative.
        temperature=0,
        rate_limiter=InMemoryRateLimiter(
            requests_per_second=settings.llm_requests_per_minute / 60,
        ),
    )


@cache
def get_embeddings() -> Embeddings:
    """Gemini embeddings. Documents are embedded as RETRIEVAL_DOCUMENT and queries as
    RETRIEVAL_QUERY by default, so the two sides of a search line up."""
    settings = get_settings()
    return GoogleGenerativeAIEmbeddings(
        model=settings.embed_model,
        google_api_key=_api_key(),
        output_dimensionality=settings.embed_dim,
    )
