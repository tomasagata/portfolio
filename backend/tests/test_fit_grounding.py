"""The code checks that sit between the LLM's answer and the recruiter. No API calls."""

from backend.fit.pipeline import build_report, ground, unsupported_numbers
from backend.fit.schemas import ExtractedRequirement, FitAssessment, Grade, JobPosting
from backend.record.loader import load_record, to_documents

RECORD = load_record()
DOCS = to_documents(RECORD)
POOL = {d.id: d for d in DOCS if d.id in {"uva", "uva-team-lead", "uva-delivery"}}

POSTING = JobPosting(
    role="Backend Engineer",
    company="Acme",
    requirements=[
        ExtractedRequirement(text="Leads a team", priority="must"),
        ExtractedRequirement(text="Rust services", priority="must"),
        ExtractedRequirement(text="Fintech domain", priority="nice"),
    ],
)


def assessment(*grades: Grade, summary: str = "Leads a 3-engineer team.") -> FitAssessment:
    return FitAssessment(grades=list(grades), resume_summary=summary)


def test_citations_outside_the_pool_are_dropped():
    results = ground(
        POSTING,
        assessment(
            Grade(
                requirement=1,
                status="matched",
                detail="d",
                evidence_ids=["uva-team-lead", "made-up"],
            )
        ),
        POOL,
    )
    assert [e.id for e in results[0].evidence] == ["uva-team-lead"]


def test_a_claim_with_no_valid_evidence_becomes_a_gap():
    results = ground(
        POSTING,
        assessment(Grade(requirement=2, status="matched", detail="d", evidence_ids=["made-up"])),
        POOL,
    )
    assert results[1].status == "gap"
    assert results[1].detail == "Not in the record."


def test_every_requirement_gets_a_result_even_if_the_llm_skips_one():
    results = ground(POSTING, assessment(), POOL)
    assert [r.status for r in results] == ["gap", "gap", "gap"]


def test_gaps_cite_nothing():
    results = ground(
        POSTING,
        assessment(Grade(requirement=3, status="gap", detail="d", evidence_ids=["uva"])),
        POOL,
    )
    assert results[2].evidence == []


def test_invented_numbers_are_caught():
    source = "shipping 16 releases with a 3-engineer team"
    assert unsupported_numbers("Shipped 16 releases leading 3 engineers.", source) == []
    assert unsupported_numbers("Shipped 40 releases.", source) == ["40"]


def test_numbers_must_match_whole_and_dates_do_not_count():
    assert unsupported_numbers("Shipped 1 release.", "shipped 16 releases") == ["1"]
    assert unsupported_numbers("Led 12 engineers.", "experience as of 2026-12") == ["12"]


def test_report_falls_back_to_the_written_summary_when_numbers_are_invented():
    report = build_report(RECORD, DOCS, POSTING, assessment(summary="Led 12 engineers."), POOL)
    assert report.resume.summary == RECORD.profile.summary


def test_resume_only_uses_cited_bullets():
    report = build_report(
        RECORD,
        DOCS,
        POSTING,
        assessment(
            Grade(requirement=1, status="matched", detail="d", evidence_ids=["uva-team-lead"])
        ),
        POOL,
    )
    assert report.counts == {"matched": 1, "adjacent": 0, "gap": 2}
    assert report.headline == "1 of 3 requirements backed by evidence"
    [uva] = report.resume.relevant
    assert uva.bullets == [next(r.text for r in RECORD.jobs[0].results if r.id == "uva-team-lead")]
    assert {r.company for r in report.resume.earlier} == {"Huawei", RECORD.jobs[2].company}
    assert report.resume.skills == ["Go", "Python"]  # that result's tools, in stack order
    assert report.resume.languages == ["Spanish (native)", "English (C2)"]


FULL_POOL = {d.id: d for d in DOCS}


def cite(*ids: str) -> FitAssessment:
    return assessment(Grade(requirement=1, status="matched", detail="d", evidence_ids=list(ids)))


def test_resume_skills_put_the_most_cited_tools_first():
    report = build_report(RECORD, DOCS, POSTING, cite("uva-pipelines", "uva-cicd-split"), FULL_POOL)
    assert report.resume.skills == ["GitHub Actions", "GitLab CI", "Docker", "Helm"]


def test_a_job_cited_only_by_its_overview_adds_its_whole_stack():
    report = build_report(RECORD, DOCS, POSTING, cite("uva-telemetry", "huawei"), FULL_POOL)
    assert report.resume.skills == ["Prometheus", "Grafana", "Huawei Cloud", "Terraform", "Ansible"]
    huawei = next(r for r in report.resume.relevant if r.company == "Huawei")
    assert huawei.bullets == []
