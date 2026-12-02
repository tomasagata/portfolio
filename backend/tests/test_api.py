"""API tests against the local Postgres (skipped when it isn't running). The fit pipeline is
replaced with a fake, so no model requests are made."""

from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient
from langchain_core.exceptions import ModelAPIError
from sqlalchemy import delete
from sqlalchemy.exc import OperationalError

from backend.api import rate_limit, turnstile
from backend.api.app import app
from backend.api.routes import fit as fit_route
from backend.config import get_settings
from backend.db import get_engine
from backend.fit.schemas import FitReport, RequirementResult, TailoredResume
from backend.reports import reports

COMPANY = "Acme Test Co"
JD = "We are hiring a backend engineer with Go and Kubernetes experience. " * 2

REPORT = FitReport(
    role="Backend Engineer",
    company=COMPANY,
    headline="1 of 1 requirements backed by evidence",
    counts={"matched": 1, "adjacent": 0, "gap": 0},
    requirements=[
        RequirementResult(req="Go", priority="must", status="matched", detail="d", evidence=[])
    ],
    resume=TailoredResume(
        headline="Software Engineer",
        city="Buenos Aires",
        summary="s",
        relevant=[],
        earlier=[],
        skills=[],
        skill_groups=[],
        education=[],
        languages=[],
        apps=[],
    ),
)


# The fake Turnstile check passes this token and rejects anything else.
GOOD_TOKEN = "good-token"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.setattr(turnstile, "verify_token", lambda token, action, ip: token == GOOD_TOKEN)
    try:
        # Startup creates the tables.
        with TestClient(app, headers={turnstile.HEADER: GOOD_TOKEN}) as client:
            rate_limit.reset()
            monkeypatch.setattr(
                fit_route,
                "run_fit_check",
                lambda jd: SimpleNamespace(report=REPORT, models=["fake-model"]),
            )
            yield client
    except OperationalError:
        pytest.skip("Postgres is not running (docker compose up -d)")
    finally:
        rate_limit.reset()
        try:
            with get_engine().begin() as conn:
                conn.execute(delete(reports).where(reports.c.company == COMPANY))
        except OperationalError:
            pass


def test_fit_check_is_saved_and_readable_by_slug(client):
    created = client.post("/fit", json={"job_description": JD})
    assert created.status_code == 200
    slug = created.json()["slug"]
    assert len(slug) == 8

    shared = client.get(f"/reports/{slug}")
    assert shared.status_code == 200
    body = shared.json()
    assert body["report"] == created.json()["report"]
    assert "job_description" not in body
    assert JD not in shared.text


def test_unknown_slug_is_404(client):
    assert client.get("/reports/nope1234").status_code == 404


def test_job_description_length_is_checked(client):
    assert client.post("/fit", json={"job_description": "too short"}).status_code == 422
    too_long = "x" * 20_001
    assert client.post("/fit", json={"job_description": too_long}).status_code == 422


def test_busy_model_is_a_503(client, monkeypatch):
    def busy(jd):
        raise ModelAPIError("503 UNAVAILABLE")

    monkeypatch.setattr(fit_route, "run_fit_check", busy)
    response = client.post("/fit", json={"job_description": JD})
    assert response.status_code == 503


def test_fit_checks_are_rate_limited_per_ip(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "fit_checks_per_hour", 2)
    codes = [client.post("/fit", json={"job_description": JD}).status_code for _ in range(3)]
    assert codes == [200, 200, 429]


def test_fit_check_needs_a_turnstile_token(client):
    missing = client.post("/fit", json={"job_description": JD}, headers={turnstile.HEADER: ""})
    assert missing.status_code == 403
    bad = client.post("/fit", json={"job_description": JD}, headers={turnstile.HEADER: "bot"})
    assert bad.status_code == 403


def test_failed_turnstile_checks_dont_use_up_the_rate_limit(client, monkeypatch):
    monkeypatch.setattr(get_settings(), "fit_checks_per_hour", 1)
    for _ in range(3):
        client.post("/fit", json={"job_description": JD}, headers={turnstile.HEADER: "bot"})
    assert client.post("/fit", json={"job_description": JD}).status_code == 200
