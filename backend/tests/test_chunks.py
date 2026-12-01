from datetime import date

from backend.rag.ingest import content_hash, plan_changes
from backend.record.loader import (
    Certification,
    Job,
    Result,
    experience_summary,
    format_months,
    job_months,
    load_record,
    result_text,
    to_documents,
)

TODAY = date(2026, 12, 1)


def test_one_chunk_per_record_item():
    record = load_record()
    docs = to_documents(record)
    results = sum(len(j.results) for j in record.jobs)
    expected = (
        3  # profile summary, experience, languages
        + len(record.jobs)
        + results
        + len(record.profile.skills)
        + len(record.profile.education)
        + len(record.profile.certifications)
        + len(record.apps)
    )
    assert len(docs) == expected
    assert len({d.id for d in docs}) == len(docs)


def test_result_chunks_carry_their_context():
    docs = {d.id: d for d in to_documents(load_record())}
    chunk = docs["uva-go-ebpf-rewrite"]
    assert "Lead Software Engineer at University of Amsterdam" in chunk.page_content
    assert chunk.metadata["kind"] == "result"
    assert chunk.metadata["job_id"] == "uva"


def test_result_chunks_end_with_the_tools_they_used():
    docs = {d.id: d for d in to_documents(load_record())}
    assert docs["uva-telemetry"].page_content.endswith(
        "with Prometheus and Grafana. Tools used: Prometheus, Grafana."
    )
    # A trailing period in the YAML doesn't double up.
    assert docs["uva-team-lead"].page_content.endswith(
        "for Loom. Tools used: Python, Go. Soft skills shown: Leadership, Teamwork."
    )
    assert "Tools used" not in docs["uva-delivery"].page_content


def test_result_chunks_end_with_the_soft_skills_they_show():
    docs = {d.id: d for d in to_documents(load_record())}
    assert docs["uva-delivery"].page_content.endswith(
        "for go-to-market. Soft skills shown: Leadership, Ownership, Planning & delivery."
    )
    assert "Soft skills" not in docs["uva-telemetry"].page_content


def test_untagged_results_keep_their_text_as_written():
    # Unchanged text keeps the content hash, so the chunk isn't re-embedded.
    assert result_text("Engineer at C", Result(id="r", text="Did a thing")) == (
        "Engineer at C: Did a thing"
    )


def test_soft_skill_list_is_not_embedded_on_its_own():
    for doc in to_documents(load_record()):
        if doc.metadata["kind"] != "result":
            assert "Soft skills" not in doc.page_content


def test_contact_details_are_never_embedded():
    profile = load_record().profile
    for doc in to_documents(load_record()):
        assert profile.email not in doc.page_content
        assert profile.linkedin not in doc.page_content
        assert profile.github not in doc.page_content


def test_hash_changes_with_the_embedding_model():
    doc = to_documents(load_record())[0]
    assert content_hash(doc, "model-a", 768) != content_hash(doc, "model-b", 768)
    assert content_hash(doc, "model-a", 768) != content_hash(doc, "model-a", 1536)


def test_only_new_or_changed_chunks_are_embedded():
    docs = to_documents(load_record())[:3]
    for d in docs:
        d.metadata["content_hash"] = content_hash(d, "m", 768)
    existing = {
        docs[0].id: docs[0].metadata["content_hash"],  # unchanged
        docs[1].id: "stale",  # changed
        "gone": "x",  # removed from the YAML
    }
    to_embed, to_delete = plan_changes(docs, existing)
    assert [d.id for d in to_embed] == [docs[1].id, docs[2].id]
    assert to_delete == ["gone"]


def job(start: str, end: str | None, role: str = "Engineer", **extra) -> Job:
    return Job(
        id="j",
        company="C",
        role=role,
        location="",
        start=start,
        end=end,
        stack=[],
        results=[],
        **extra,
    )


def test_finished_jobs_count_start_and_end_months():
    assert len(job_months(job("2021-04", "2024-03"), TODAY)) == 36
    assert len(job_months(job("2024-04", "2024-08"), TODAY)) == 5


def test_current_jobs_count_months_before_this_one():
    assert len(job_months(job("2025-03", None), TODAY)) == 21


def test_format_months():
    assert format_months(21) == "1 year 9 months"
    assert format_months(24) == "2 years"
    assert format_months(5) == "5 months"
    assert format_months(1) == "1 month"


def test_experience_summary_skips_gaps_between_jobs():
    text = experience_summary(load_record(), TODAY)
    # 36 + 5 + 21 months; the master's (2024-09 to 2025-02) is not work experience
    assert "Total professional experience as of 2026-12: 5 years 2 months" in text
    assert "of which 5 months as an intern" in text
    assert "Go 1 year 9 months" in text
    assert "Python 4 years 9 months" in text


def test_role_chunks_carry_their_duration():
    docs = {d.id: d for d in to_documents(load_record(), TODAY)}
    assert "(2025-03 to present, 1 year 9 months)" in docs["uva-telemetry"].page_content


def test_job_overview_includes_about_and_summary():
    record = load_record()
    record.jobs = [job("2024-01", "2024-06", about="Makes widgets.", summary="Built the API.")]
    overview = next(d for d in to_documents(record, TODAY) if d.metadata["kind"] == "job")
    assert "About C: Makes widgets." in overview.page_content
    assert "What I did: Built the API." in overview.page_content


def test_certifications_get_their_own_chunk():
    record = load_record()
    record.profile.certifications = [
        Certification(id="cert-x", name="CKA", issuer="The Linux Foundation", year=2026)
    ]
    docs = {d.id: d for d in to_documents(record, TODAY)}
    assert docs["cert-x"].metadata["kind"] == "certification"
    assert "CKA, issued by The Linux Foundation in 2026" in docs["cert-x"].page_content
