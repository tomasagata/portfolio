from backend.rag.ingest import content_hash, plan_changes
from backend.record.loader import load_record, to_documents


def test_one_chunk_per_record_item():
    record = load_record()
    docs = to_documents(record)
    results = sum(len(j.results) for j in record.jobs)
    expected = (
        1  # profile summary
        + len(record.jobs)
        + results
        + len(record.profile.skills)
        + len(record.profile.education)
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


def test_contact_details_are_never_embedded():
    profile = load_record().profile
    for doc in to_documents(load_record()):
        assert profile.email not in doc.page_content
        assert profile.linkedin not in doc.page_content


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
