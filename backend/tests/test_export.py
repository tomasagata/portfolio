import json
from datetime import date

from backend.record.export import export_site, write_export
from backend.record.loader import load_record

TODAY = date(2026, 12, 1)
DATA = export_site(load_record(), TODAY)


def test_jobs_carry_durations_and_current_flag():
    uva = DATA["jobs"][0]
    assert uva["id"] == "uva"
    assert uva["current"] is True
    assert uva["months"] == 21
    assert uva["duration"] == "1 year 9 months"
    assert uva["results"][0] == {"id": "uva-loom", "text": uva["results"][0]["text"]}
    assert all(set(r) == {"id", "text"} for r in uva["results"])
    assert [j["current"] for j in DATA["jobs"][1:]] == [False] * (len(DATA["jobs"]) - 1)


def test_totals_count_overlapping_months_once():
    assert DATA["generated_at"] == "2026-12"
    assert DATA["totals"] == {"months": 62, "duration": "5 years 2 months", "companies": 3}


def test_tools_are_sorted_by_use_and_name_their_jobs():
    months = [t["months"] for t in DATA["tools"]]
    assert months == sorted(months, reverse=True)
    python = next(t for t in DATA["tools"] if t["name"] == "Python")
    assert python["months"] == 57
    assert python["job_ids"] == ["uva", "efege"]


def test_written_file_is_valid_json(tmp_path):
    out = tmp_path / "nested" / "record.json"
    write_export(out, TODAY)
    assert json.loads(out.read_text())["profile"]["name"] == "Tomas Agata"


def test_soft_skills_stay_out_of_the_site():
    assert "soft_skills" not in DATA["profile"]
