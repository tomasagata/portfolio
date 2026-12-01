"""Load the career record (data/record/*.yaml) and split it into chunks for embedding.

Chunks follow the record's structure instead of fixed-size text windows: one chunk per result
bullet, one per job overview, skill group, degree and app. Each chunk is one piece of evidence
the fit report can cite by id, and it carries its context (role, company, dates) in the text so
its embedding means something on its own.
"""

from pathlib import Path

import yaml
from langchain_core.documents import Document
from pydantic import BaseModel

RECORD_DIR = Path(__file__).resolve().parents[3] / "data" / "record"


class Result(BaseModel):
    id: str
    text: str


class Job(BaseModel):
    id: str
    company: str
    role: str
    location: str
    start: str
    end: str | None
    stack: list[str]
    results: list[Result]


class Education(BaseModel):
    id: str
    degree: str
    school: str
    location: str
    start: str
    end: str


class SkillGroup(BaseModel):
    id: str
    label: str
    items: list[str]


class Profile(BaseModel):
    name: str
    headline: str
    city: str
    email: str
    linkedin: str
    summary: str
    education: list[Education]
    skills: list[SkillGroup]


class App(BaseModel):
    id: str
    name: str
    url: str
    shows: list[str]
    description: str
    related_results: list[str] = []


class Record(BaseModel):
    profile: Profile
    jobs: list[Job]
    apps: list[App]


def load_record(directory: Path = RECORD_DIR) -> Record:
    def read(name: str):
        return yaml.safe_load((directory / name).read_text())

    return Record(
        profile=read("profile.yaml"),
        jobs=read("jobs.yaml"),
        apps=read("apps.yaml"),
    )


def format_dates(start: str, end: str | None) -> str:
    return f"{start} to {end or 'present'}"


def to_documents(record: Record) -> list[Document]:
    """Turn the record into chunks. Contact details (email, LinkedIn) are left out on purpose:
    anything embedded can be retrieved and repeated by the chat."""
    p = record.profile
    docs = [
        Document(
            id="profile-summary",
            page_content=f"Professional summary of {p.name}, {p.headline}: {p.summary}",
            metadata={"kind": "profile"},
        )
    ]

    for job in record.jobs:
        where = f"{job.role} at {job.company} ({format_dates(job.start, job.end)})"
        job_meta = {
            "job_id": job.id,
            "company": job.company,
            "role": job.role,
            "start": job.start,
            "end": job.end,
        }
        docs.append(
            Document(
                id=job.id,
                page_content=f"{where}, {job.location}. Tools used: {', '.join(job.stack)}.",
                metadata={"kind": "job", **job_meta},
            )
        )
        docs += [
            Document(
                id=r.id,
                page_content=f"{where}: {r.text}",
                metadata={"kind": "result", **job_meta},
            )
            for r in job.results
        ]

    docs += [
        Document(
            id=s.id,
            page_content=f"Skills, {s.label}: {', '.join(s.items)}",
            metadata={"kind": "skill"},
        )
        for s in p.skills
    ]
    docs += [
        Document(
            id=e.id,
            page_content=f"Education: {e.degree}, {e.school}, {e.location} "
            f"({format_dates(e.start, e.end)})",
            metadata={"kind": "education"},
        )
        for e in p.education
    ]
    docs += [
        Document(
            id=a.id,
            page_content=f"App {a.name}: {a.description} Shows: {', '.join(a.shows)}.",
            metadata={"kind": "app", "url": a.url, "related_results": a.related_results},
        )
        for a in record.apps
    ]
    return docs
