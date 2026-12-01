"""Load the career record (data/record/*.yaml) and split it into chunks for embedding.

Chunks follow the record's structure instead of fixed-size text windows: one chunk per result
bullet, one per job overview, skill group, degree and app. Each chunk is one piece of evidence
the fit report can cite by id, and it carries its context (role, company, dates) in the text so
its embedding means something on its own.
"""

from datetime import date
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
    languages: list[str]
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


# --- Durations ---------------------------------------------------------------------------
# LLMs are unreliable at date arithmetic, and don't know today's date. So durations are
# computed here and written into the chunks; the grader reads "1 year 9 months" instead of
# working it out from "2025-03 to present".


def _month_index(yyyy_mm: str) -> int:
    year, month = yyyy_mm.split("-")
    return int(year) * 12 + int(month) - 1


def job_months(job: Job, today: date) -> set[int]:
    """The months a job covers. A finished job counts its start and end months; a current one
    counts every month before the current one."""
    end = _month_index(job.end) + 1 if job.end else today.year * 12 + today.month - 1
    return set(range(_month_index(job.start), end))


def format_months(months: int) -> str:
    years, rest = divmod(months, 12)
    parts = []
    if years:
        parts.append(f"{years} year{'s' if years > 1 else ''}")
    if rest or not years:
        parts.append(f"{rest} month{'s' if rest != 1 else ''}")
    return " ".join(parts)


def experience_summary(record: Record, today: date) -> str:
    """Total experience, and experience per technology (every role that used it). Months are
    counted once even if roles overlap."""
    total = set().union(*(job_months(j, today) for j in record.jobs))
    intern = set().union(
        set(), *(job_months(j, today) for j in record.jobs if "intern" in j.role.lower())
    )
    by_tool: dict[str, set[int]] = {}
    for job in record.jobs:
        for tool in job.stack:
            by_tool.setdefault(tool, set()).update(job_months(job, today))
    tools = sorted(by_tool.items(), key=lambda item: (-len(item[1]), item[0]))

    text = f"Total professional experience as of {today:%Y-%m}: {format_months(len(total))}"
    if intern:
        text += f", of which {format_months(len(intern))} as an intern"
    text += ". Experience per technology, counting every role that used it: "
    text += "; ".join(f"{tool} {format_months(len(months))}" for tool, months in tools) + "."
    return text


def to_documents(record: Record, today: date | None = None) -> list[Document]:
    """Turn the record into chunks. Contact details (email, LinkedIn) are left out on purpose:
    anything embedded can be retrieved and repeated by the chat."""
    today = today or date.today()
    p = record.profile
    docs = [
        Document(
            id="profile-summary",
            page_content=f"Professional summary of {p.name}, {p.headline}: {p.summary}",
            metadata={"kind": "profile"},
        ),
        Document(
            id="profile-experience",
            page_content=experience_summary(record, today),
            metadata={"kind": "profile"},
        ),
        Document(
            id="profile-languages",
            page_content=f"Languages: {', '.join(p.languages)}",
            metadata={"kind": "profile"},
        ),
    ]

    for job in record.jobs:
        duration = format_months(len(job_months(job, today)))
        where = f"{job.role} at {job.company} ({format_dates(job.start, job.end)}, {duration})"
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
