"""Run the fit check on every case in cases.yaml and score it against the expectations.

    uv run python tests/evals/run_evals.py
    RETRIEVAL_MODE=mmr uv run python tests/evals/run_evals.py     # compare a setting

This calls Gemini (2 requests per case), so it is not part of `pytest`. LLM answers vary a little
between runs, so look at the totals over several cases, not one line.
"""

import re
import time
from pathlib import Path

import yaml
from langchain_core.callbacks import get_usage_metadata_callback

from backend.config import get_settings
from backend.fit.pipeline import run_fit_check

HERE = Path(__file__).parent


def check_case(case: dict) -> tuple[dict[str, list[bool]], float, int]:
    """Score one case. Returns the scores, the seconds it took and the input tokens sent."""
    start = time.perf_counter()
    with get_usage_metadata_callback() as usage:
        run = run_fit_check((HERE / case["jd"]).read_text())
    seconds = time.perf_counter() - start
    report = run.report
    scores: dict[str, list[bool]] = {"found": [], "status": [], "shown": [], "cited": []}

    # Usage is keyed by model, which also shows whether the fallback model answered.
    tokens_in = sum(u["input_tokens"] for u in usage.usage_metadata.values())
    models = ", ".join(
        f"{name} {u['input_tokens']:,} in / {u['output_tokens']:,} out"
        for name, u in usage.usage_metadata.items()
    )
    print(f"\n{report.role} at {report.company}: {report.counts}")
    print(f"  {seconds:.1f}s, {len(run.pool)} evidence items, {models}")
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
    return scores, seconds, tokens_in


def main() -> None:
    settings = get_settings()
    if settings.evidence_mode == "full":
        print(f"chat={settings.chat_model}  evidence=full record")
    else:
        mmr = f" lambda={settings.mmr_lambda}" if settings.retrieval_mode == "mmr" else ""
        print(
            f"chat={settings.chat_model}  evidence=retrieved"
            f"  ({settings.retrieval_mode} k={settings.evidence_k}{mmr})"
        )

    totals: dict[str, list[bool]] = {"found": [], "status": [], "shown": [], "cited": []}
    seconds, tokens = [], []
    for case in yaml.safe_load((HERE / "cases.yaml").read_text()):
        scores, case_seconds, case_tokens = check_case(case)
        for key, values in scores.items():
            totals[key] += values
        seconds.append(case_seconds)
        tokens.append(case_tokens)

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
    print(f"{'avg time per case':24} {sum(seconds) / len(seconds):.1f}s")
    print(f"{'avg input tokens':24} {sum(tokens) // len(tokens):,}")


if __name__ == "__main__":
    main()
