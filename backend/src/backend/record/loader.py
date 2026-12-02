"""Load the career record (record/*.yaml at the repo root) and split it into chunks for embedding.

Chunks follow the record's structure instead of fixed-size text windows: one chunk per result
bullet, one per job overview, skill group, degree and app. Each chunk is one piece of evidence
the fit report can cite by id, and it carries its context (role, company, dates) in the text so
its embedding means something on its own.
"""

from datetime import date
from pathlib import Path
from typing import Annotated

import yaml
from langchain_core.documents import Document
from pydantic import BaseModel, StringConstraints, model_validator

from backend.config import get_settings

# The repo-root record/ folder. Set RECORD_DIR to read it from somewhere else.
RECORD_DIR = Path(__file__).resolve().parents[4] / "record"


class Result(BaseModel):
    id: str
    text: str
    # The tools this result involved, each one from the job's stack. They're written into the
    # result's chunk, so the fit grader can cite this result (not just the job) for a tool.
    skills: list[str] = []
    # The soft skills this result shows (leadership, teamwork...), each one from the profile's
    # soft_skills. Written into the chunk like skills, so vague requirements can cite the work.
    soft_skills: list[str] = []


YearMonth = Annotated[str, StringConstraints(pattern=r"^\d{4}-(0[1-9]|1[0-2])$")]


class Project(BaseModel):
    """Something in progress or recently shipped at the current job (site only, not embedded)."""

    title: str
    body: str
    status: str


class Job(BaseModel):
    id: str
    company: str
    role: str
    location: str
    start: YearMonth
    end: YearMonth | None
    stack: list[str]
    results: list[Result]
    # What the company does, in one or two lines.
    about: str | None = None
    # What I did there, in two or three sentences.
    summary: str | None = None
    # Shown on the site's current-role card; not embedded.
    team: str | None = None
    reports_to: str | None = None
    scope: str | None = None
    projects: list[Project] = []

    @model_validator(mode="after")
    def results_use_stack_tools(self) -> Job:
        """The stack stays the one list of tools per job (experience per technology counts it),
        so a result can only name tools that are in it."""
        for r in self.results:
            unknown = [s for s in r.skills if s not in self.stack]
            if unknown:
                raise ValueError(
                    f"Result {r.id!r} lists {', '.join(unknown)}, which is not in the stack of "
                    f"job {self.id!r}. Stack: {', '.join(self.stack)}"
                )
        return self


class Education(BaseModel):
    id: str
    degree: str
    school: str
    location: str
    start: YearMonth
    end: YearMonth
    # Focus area, thesis or honours.
    focus: str | None = None


class Certification(BaseModel):
    id: str
    name: str
    issuer: str
    year: int
    expires: int | None = None
    credential_id: str | None = None
    verify_url: str | None = None


class SkillGroup(BaseModel):
    id: str
    label: str
    items: list[str]


class Profile(BaseModel):
    name: str
    headline: str
    # One line under the name on the home page.
    tagline: str
    city: str
    email: str
    linkedin: str
    github: str | None = None
    website: str | None = None
    languages: list[str]
    summary: str
    education: list[Education]
    certifications: list[Certification] = []
    skills: list[SkillGroup]
    # The soft skills a result can list. Not embedded on their own: a soft skill only counts
    # through a result that shows it.
    soft_skills: list[str] = []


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

    @model_validator(mode="after")
    def results_use_profile_soft_skills(self) -> Record:
        """Soft skills come from one list, so the same skill is always written the same way."""
        allowed = self.profile.soft_skills
        for job in self.jobs:
            for r in job.results:
                unknown = [s for s in r.soft_skills if s not in allowed]
                if unknown:
                    raise ValueError(
                        f"Result {r.id!r} of job {job.id!r} lists the soft skill "
                        f"{', '.join(unknown)}, which is not in soft_skills in profile.yaml. "
                        f"Allowed: {', '.join(allowed) or '(none)'}"
                    )
        return self


def load_record(directory: Path | None = None) -> Record:
    directory = directory or get_settings().record_dir or RECORD_DIR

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


def total_months(jobs: list[Job], today: date) -> set[int]:
    """Every month covered by any of these jobs, counted once even if jobs overlap."""
    return set().union(set(), *(job_months(j, today) for j in jobs))


def tool_months(record: Record, today: date) -> list[tuple[str, set[int]]]:
    """Months each tool was used (every role that lists it), most used first."""
    by_tool: dict[str, set[int]] = {}
    for job in record.jobs:
        for tool in job.stack:
            by_tool.setdefault(tool, set()).update(job_months(job, today))
    return sorted(by_tool.items(), key=lambda item: (-len(item[1]), item[0]))


def experience_summary(record: Record, today: date) -> str:
    """Total experience, and experience per technology (every role that used it). Months are
    counted once even if roles overlap."""
    total = total_months(record.jobs, today)
    intern = total_months([j for j in record.jobs if "intern" in j.role.lower()], today)
    tools = tool_months(record, today)

    text = f"Total professional experience as of {today:%Y-%m}: {format_months(len(total))}"
    if intern:
        text += f", of which {format_months(len(intern))} as an intern"
    text += ". Experience per technology, counting every role that used it: "
    text += "; ".join(f"{tool} {format_months(len(months))}" for tool, months in tools) + "."
    return text


def result_text(where: str, result: Result) -> str:
    """A result's chunk: where it happened, what was done, the tools it used and the soft
    skills it shows."""
    if not result.skills and not result.soft_skills:
        return f"{where}: {result.text}"
    text = f"{where}: {result.text.rstrip('.')}."
    if result.skills:
        text += f" Tools used: {', '.join(result.skills)}."
    if result.soft_skills:
        text += f" Soft skills shown: {', '.join(result.soft_skills)}."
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
        overview = f"{where}, {job.location}."
        if job.about:
            overview += f" About {job.company}: {job.about}"
        if job.summary:
            overview += f" What I did: {job.summary}"
        overview += f" Tools used: {', '.join(job.stack)}."
        docs.append(
            Document(id=job.id, page_content=overview, metadata={"kind": "job", **job_meta})
        )
        docs += [
            Document(
                id=r.id,
                page_content=result_text(where, r),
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
            f"({format_dates(e.start, e.end)})" + (f". Focus: {e.focus}" if e.focus else ""),
            metadata={"kind": "education"},
        )
        for e in p.education
    ]
    docs += [
        Document(
            id=c.id,
            page_content=f"Certification: {c.name}, issued by {c.issuer} in {c.year}"
            + (f", valid until {c.expires}" if c.expires else ""),
            metadata={"kind": "certification"},
        )
        for c in p.certifications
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
