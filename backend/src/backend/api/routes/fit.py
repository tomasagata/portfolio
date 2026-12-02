from fastapi import APIRouter, Depends, HTTPException
from langchain_core.exceptions import (
    ModelAPIError,
    ModelConnectionError,
    ModelRateLimitError,
    ModelTimeoutError,
)
from pydantic import BaseModel, Field

from backend.api.rate_limit import limit_fit_checks
from backend.api.turnstile import require_turnstile
from backend.fit.pipeline import MAX_JOB_DESCRIPTION_CHARS, run_fit_check
from backend.fit.schemas import FitReport
from backend.reports import save_report

router = APIRouter()

# Failures that go away on their own (model overloaded, quota hit, network). Provider-neutral
# LangChain types, so this file doesn't change if the model provider does.
TEMPORARY_MODEL_ERRORS = (
    ModelAPIError,
    ModelRateLimitError,
    ModelConnectionError,
    ModelTimeoutError,
)


class FitRequest(BaseModel):
    job_description: str = Field(min_length=50, max_length=MAX_JOB_DESCRIPTION_CHARS)


class FitResponse(BaseModel):
    slug: str
    report: FitReport


# Turnstile first, so requests that fail it don't count against the rate limit.
@router.post("/fit", dependencies=[Depends(require_turnstile("fit")), Depends(limit_fit_checks)])
def create_fit_report(body: FitRequest) -> FitResponse:
    """Run the fit check on a job description and save it under a new share slug.

    A plain `def` (not `async def`): the pipeline blocks for ~25s on model calls, and FastAPI
    runs sync endpoints in a thread pool so other requests keep being served meanwhile."""
    try:
        run = run_fit_check(body.job_description)
    except TEMPORARY_MODEL_ERRORS as e:
        raise HTTPException(
            status_code=503, detail="The AI model is busy right now. Try again in a minute."
        ) from e
    saved = save_report(run.report, body.job_description, run.models)
    return FitResponse(slug=saved.slug, report=saved.report)
