"""The fit check, in five steps:

1. extract   LLM call: job description -> role, company, requirements
2. retrieve  one embedding request: top-k record chunks per requirement, merged into one pool
3. grade     LLM call: each requirement -> matched / adjacent / gap, citing evidence ids
4. ground    plain code: drop citations the LLM was never shown, demote claims with no evidence
5. build     plain code: counts, headline and a resume made only of real bullets

Steps 4 and 5 are code on purpose: the LLM is good at judging, but whatever reaches a recruiter
has to be checked against the record, not trusted.
"""

import re
from collections import Counter
from dataclasses import dataclass
from datetime import date

from langchain_core.callbacks import get_usage_metadata_callback
from langchain_core.documents import Document

from backend.config import get_settings
from backend.fit.prompts import EXTRACT, GRADE
from backend.fit.schemas import (
    Evidence,
    FitAssessment,
    FitReport,
    JobPosting,
    RequirementResult,
    ResumeApp,
    ResumeEducation,
    ResumeRole,
    ResumeSkillGroup,
    TailoredResume,
)
from backend.llm import structured_model
from backend.rag.retrieve import Hit, search_many
from backend.record.loader import (
    Record,
    format_months,
    job_months,
    load_record,
    to_documents,
)

MAX_JOB_DESCRIPTION_CHARS = 20_000


@dataclass
class FitCheckRun:
    """Everything the pipeline produced, kept for inspection (`backend fit --verbose`)."""

    posting: JobPosting
    hits: list[list[Hit]]
    pool: dict[str, Document]
    assessment: FitAssessment
    report: FitReport
    # Models that answered, e.g. the fallback when the main model was unavailable.
    models: list[str]


# --- 1. extract ---------------------------------------------------------------------------


def extract(job_description: str) -> JobPosting:
    chain = EXTRACT | structured_model(JobPosting)
    return chain.invoke({"job_description": job_description})


# --- 2. retrieve --------------------------------------------------------------------------


def build_pool(record_docs: list[Document], hits: list[list[Hit]]) -> dict[str, Document]:
    """Merge every requirement's hits into one evidence list, without duplicates. Job overviews
    are always included: they carry the dates the grader needs to judge seniority."""
    pool = {d.id: d for d in record_docs if d.metadata["kind"] == "job"}
    for requirement_hits in hits:
        for hit in requirement_hits:
            pool.setdefault(hit.document.id, hit.document)
    return pool


# --- 3. grade -----------------------------------------------------------------------------


def grade(posting: JobPosting, pool: dict[str, Document]) -> FitAssessment:
    chain = GRADE | structured_model(FitAssessment)
    return chain.invoke(
        {
            "role": posting.role,
            "company": posting.company,
            "requirements": "\n".join(
                f"{i}. [{r.priority}] {r.text}" for i, r in enumerate(posting.requirements, 1)
            ),
            "evidence": "\n".join(f"[{doc_id}] {doc.page_content}" for doc_id, doc in pool.items()),
        }
    )


# --- 4. ground ----------------------------------------------------------------------------


def ground(
    posting: JobPosting, assessment: FitAssessment, pool: dict[str, Document]
) -> list[RequirementResult]:
    """Line the grades up with the requirements and keep only claims the evidence supports."""
    grades = {}
    for g in assessment.grades:
        grades.setdefault(g.requirement, g)  # first grade wins if one is repeated

    results = []
    for i, req in enumerate(posting.requirements, 1):
        g = grades.get(i)
        if g is None:
            status, detail, ids = "gap", "Not assessed.", []
        else:
            status, detail = g.status, g.detail
            ids = [e for e in dict.fromkeys(g.evidence_ids) if e in pool]
            if status != "gap" and not ids:
                status, detail = "gap", "Not in the record."
            if status == "gap":
                ids = []
        results.append(
            RequirementResult(
                req=req.text,
                priority=req.priority,
                status=status,
                detail=detail,
                evidence=[
                    Evidence(id=e, kind=pool[e].metadata["kind"], text=pool[e].page_content)
                    for e in ids
                ],
            )
        )
    return results


NUMBER = re.compile(r"\d+(?:[.,]\d+)*")
YEAR_MONTH = re.compile(r"\b\d{4}-\d{2}\b")


def unsupported_numbers(text: str, source: str) -> list[str]:
    """Numbers in `text` that never appear in `source`: the easiest hallucination to catch.
    Numbers are compared whole ("1" is not found inside "16"), and YYYY-MM dates are ignored so
    the month in "2026-12" can't vouch for "12 engineers"."""
    known = set(NUMBER.findall(YEAR_MONTH.sub(" ", source)))
    return [n for n in NUMBER.findall(YEAR_MONTH.sub(" ", text)) if n not in known]


# --- 5. build -----------------------------------------------------------------------------


MAX_RESUME_SKILLS = 12


def build_resume(
    record: Record, cited: set[str], summary: str, today: date | None = None
) -> TailoredResume:
    today = today or date.today()
    relevant, earlier = [], []
    # Tools of the cited results, counted per result; a job cited only by its overview adds
    # its whole stack, since nothing narrower was cited.
    tool_counts: Counter[str] = Counter()
    overview_tools: list[str] = []
    for job in record.jobs:
        cited_results = [r for r in job.results if r.id in cited]
        role = ResumeRole(
            title=job.role,
            company=job.company,
            start=job.start,
            end=job.end,
            duration=format_months(len(job_months(job, today))),
            bullets=[r.text for r in cited_results],
        )
        if cited_results:
            relevant.append(role)
            for tool in job.stack:  # stack order breaks ties
                tool_counts[tool] += sum(tool in r.skills for r in cited_results)
        elif job.id in cited:
            relevant.append(role)
            overview_tools += job.stack
        else:
            earlier.append(role)
    # sorted() is stable, so tools cited equally often keep record order.
    skills = sorted((t for t, n in tool_counts.items() if n), key=lambda t: -tool_counts[t])
    skills += [t for t in dict.fromkeys(overview_tools) if t not in skills]
    p = record.profile
    return TailoredResume(
        headline=p.headline,
        city=p.city,
        summary=summary,
        relevant=relevant,
        earlier=earlier,
        skills=skills[:MAX_RESUME_SKILLS],
        skill_groups=[ResumeSkillGroup(label=g.label, items=g.items) for g in p.skills],
        education=[
            ResumeEducation(degree=e.degree, school=e.school, start=e.start, end=e.end)
            for e in p.education
        ],
        languages=p.languages,
        apps=[
            ResumeApp(name=a.name, url=a.url, shows=a.shows)
            for a in record.apps
            if a.id in cited or cited & set(a.related_results)
        ],
    )


def build_report(
    record: Record,
    record_docs: list[Document],
    posting: JobPosting,
    assessment: FitAssessment,
    pool: dict[str, Document],
) -> FitReport:
    results = ground(posting, assessment, pool)
    counts = {s: sum(r.status == s for r in results) for s in ("matched", "adjacent", "gap")}
    cited = {e.id for r in results for e in r.evidence}

    all_text = "\n".join(d.page_content for d in record_docs)
    summary = assessment.resume_summary
    if unsupported_numbers(summary, all_text):
        summary = record.profile.summary  # fall back to the summary you wrote yourself

    return FitReport(
        role=posting.role,
        company=posting.company,
        headline=f"{counts['matched']} of {len(results)} requirements backed by evidence",
        counts=counts,
        requirements=results,
        resume=build_resume(record, cited, summary),
    )


def run_fit_check(job_description: str) -> FitCheckRun:
    job_description = job_description.strip()
    if not job_description:
        raise ValueError("The job description is empty.")
    if len(job_description) > MAX_JOB_DESCRIPTION_CHARS:
        raise ValueError(f"The job description is over {MAX_JOB_DESCRIPTION_CHARS} characters.")

    record = load_record()
    record_docs = to_documents(record)

    settings = get_settings()
    with get_usage_metadata_callback() as usage:
        posting = extract(job_description)
        if settings.evidence_mode == "full":
            hits = [[] for _ in posting.requirements]
            pool = {d.id: d for d in record_docs}
        else:
            hits = search_many([r.text for r in posting.requirements], k=settings.evidence_k)
            pool = build_pool(record_docs, hits)
        assessment = grade(posting, pool)
    report = build_report(record, record_docs, posting, assessment, pool)
    return FitCheckRun(posting, hits, pool, assessment, report, sorted(usage.usage_metadata))
