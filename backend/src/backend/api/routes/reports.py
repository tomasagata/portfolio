from fastapi import APIRouter, HTTPException

from backend.reports import SavedReport, get_report

router = APIRouter()


@router.get("/reports/{slug}")
def read_report(slug: str) -> SavedReport:
    """A saved report, for the share page. The pasted job description is not included."""
    saved = get_report(slug)
    if saved is None:
        raise HTTPException(status_code=404, detail="No report with this link.")
    return saved
