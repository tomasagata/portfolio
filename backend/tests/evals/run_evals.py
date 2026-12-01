"""Run the fit check on every case in cases.yaml and score it against the expectations.

    uv run python tests/evals/run_evals.py
    RETRIEVAL_MODE=mmr uv run python tests/evals/run_evals.py     # compare a setting

This calls Gemini (2 requests per case), so it is not part of `pytest`. LLM answers vary a little
between runs, so look at the totals over several cases, not one line.
"""

import re
from pathlib import Path

import yaml

from backend.config import get_settings
from backend.fit.pipeline import run_fit_check

HERE = Path(__file__).parent


def check_case(case: dict) -> dict[str, list[bool]]:
    run = run_fit_check((HERE / case["jd"]).read_text())
    report = run.report
    scores: dict[str, list[bool]] = {"found": [], "status": [], "shown": [], "cited": []}

    print(f"\n{report.role} at {report.company}: {report.counts}")
    for exp in case["expect"]:
        pattern = re.compile(exp["about"], re.IGNORECASE)
        req = next((r for r in report.requirements if pattern.search(r.req)), None)
        scores["found"].append(req is not None)
        if req is None:
            print(f"  ✗ {exp['about']!r}: no extracted requirement matches")
            continue

        status_ok = req.status in exp["status"]
        scores["status"].append(status_ok)
        line = f"  {'✓' if status_ok else '✗'} {req.status:8} {req.req}"
        if not status_ok:
            line += f"  (expected {'/'.join(exp['status'])})"

        if wanted := set(exp.get("evidence_any", [])):
            shown = bool(wanted & set(run.pool))
            cited = bool(wanted & {e.id for e in req.evidence})
            scores["shown"].append(shown)
            scores["cited"].append(cited)
            line += (
                f"\n      evidence: shown {'✓' if shown else '✗'}  cited {'✓' if cited else '✗'}"
            )
            line += f"  (wanted one of {', '.join(sorted(wanted))})"
        print(line)

    if "max_matched" in case:
        ok = report.counts["matched"] <= case["max_matched"]
        scores["status"].append(ok)
        if not ok:
            print(f"  ✗ {report.counts['matched']} matched, at most {case['max_matched']} expected")
    return scores


def main() -> None:
    settings = get_settings()
    print(
        f"chat={settings.chat_model}  retrieval={settings.retrieval_mode}  k={settings.evidence_k}",
        end="",
    )
    print(f" (lambda {settings.mmr_lambda})" if settings.retrieval_mode == "mmr" else "")

    totals: dict[str, list[bool]] = {"found": [], "status": [], "shown": [], "cited": []}
    for case in yaml.safe_load((HERE / "cases.yaml").read_text()):
        for key, values in check_case(case).items():
            totals[key] += values

    labels = {
        "found": "requirements extracted",
        "status": "grades as expected",
        "shown": "evidence retrieved",
        "cited": "evidence cited",
    }
    print()
    for key, label in labels.items():
        values = totals[key]
        print(f"{label:24} {sum(values)}/{len(values)}")


if __name__ == "__main__":
    main()
