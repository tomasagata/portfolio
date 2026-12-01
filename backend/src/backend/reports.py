"""Saved fit reports. A share link (/r/<slug>) points at one row, and the row never changes:
the link keeps showing the report as it was made, even after the career record is updated."""

import secrets
from datetime import datetime

from pydantic import BaseModel
from sqlalchemy import Column, DateTime, MetaData, String, Table, Text, func, insert, select
from sqlalchemy.dialects.postgresql import ARRAY, JSONB

from backend.db import get_engine
from backend.fit.schemas import FitReport

metadata = MetaData()

reports = Table(
    "reports",
    metadata,
    Column("slug", String(16), primary_key=True),
    Column("created_at", DateTime(timezone=True), nullable=False, server_default=func.now()),
    Column("role", Text, nullable=False),
    Column("company", Text, nullable=False),
    # Kept for evaluating the pipeline later; never returned by the share endpoint.
    Column("job_description", Text, nullable=False),
    Column("models", ARRAY(Text), nullable=False),
    Column("report", JSONB, nullable=False),
)


class SavedReport(BaseModel):
    slug: str
    created_at: datetime
    report: FitReport


def ensure_tables() -> None:
    metadata.create_all(get_engine())


def new_slug() -> str:
    """8 random URL-safe characters (48 bits): short enough to share, too many to guess."""
    return secrets.token_urlsafe(6)


def save_report(report: FitReport, job_description: str, models: list[str]) -> SavedReport:
    with get_engine().begin() as conn:
        row = conn.execute(
            insert(reports)
            .values(
                slug=new_slug(),
                role=report.role,
                company=report.company,
                job_description=job_description,
                models=models,
                report=report.model_dump(mode="json"),
            )
            .returning(reports.c.slug, reports.c.created_at)
        ).one()
    return SavedReport(slug=row.slug, created_at=row.created_at, report=report)


def get_report(slug: str) -> SavedReport | None:
    with get_engine().connect() as conn:
        row = conn.execute(
            select(reports.c.slug, reports.c.created_at, reports.c.report).where(
                reports.c.slug == slug
            )
        ).one_or_none()
    if row is None:
        return None
    return SavedReport(
        slug=row.slug, created_at=row.created_at, report=FitReport.model_validate(row.report)
    )
