"""Sanity checks on the career record. Evidence ids must be unique, or a citation in a fit
report could point at the wrong bullet."""

from collections import Counter
from pathlib import Path

import pytest
import yaml
from pydantic import ValidationError

from backend.record.loader import Job, Record, Result, load_record

RECORD = Path(__file__).parent.parent / "data" / "record"


def load(name: str):
    return yaml.safe_load((RECORD / name).read_text())


def all_ids() -> list[str]:
    profile, jobs, apps = load("profile.yaml"), load("jobs.yaml"), load("apps.yaml")
    ids = [e["id"] for e in profile["education"]] + [s["id"] for s in profile["skills"]]
    ids += [c["id"] for c in profile.get("certifications", [])]
    for job in jobs:
        ids.append(job["id"])
        ids += [r["id"] for r in job["results"]]
    ids += [a["id"] for a in apps]
    return ids


def test_ids_are_unique():
    dupes = [i for i, n in Counter(all_ids()).items() if n > 1]
    assert not dupes


def test_dates_are_year_month_strings():
    for job in load("jobs.yaml"):
        assert isinstance(job["start"], str) and len(job["start"]) == 7
        assert job["end"] is None or (isinstance(job["end"], str) and len(job["end"]) == 7)


def test_app_results_exist():
    known = set(all_ids())
    for app in load("apps.yaml"):
        assert set(app.get("related_results", [])) <= known


def test_record_matches_the_schema():
    load_record()  # raises ValidationError on a missing field or a malformed date


@pytest.mark.parametrize("start", ["2025-3", "2025-13", "March 2025"])
def test_malformed_dates_are_rejected(start):
    with pytest.raises(ValidationError):
        Job(id="j", company="C", role="R", location="", start=start, end=None, stack=[], results=[])


def test_result_skills_must_be_in_the_job_stack():
    with pytest.raises(ValidationError, match="'r' lists Rust"):
        Job(
            id="j",
            company="C",
            role="R",
            location="",
            start="2025-03",
            end=None,
            stack=["Go"],
            results=[Result(id="r", text="t", skills=["Go", "Rust"])],
        )


def test_result_soft_skills_must_be_in_the_profile_list():
    data = load_record().model_dump()
    data["jobs"][0]["results"][0]["soft_skills"] = ["Leadership", "Juggling"]
    with pytest.raises(ValidationError, match="soft skill Juggling, which is not in soft_skills"):
        Record.model_validate(data)
