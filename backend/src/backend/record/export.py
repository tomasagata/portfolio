"""Export the career record for the static site and the PDF CV (`backend export-site`).

The frontend and the Typst CV template read this JSON at build time instead of the YAML, so the
record is validated once (by the Pydantic models) and durations come from the same code the fit
check uses. Contact details are included: they're already public on the site and the CV.
"""

import json
from datetime import date
from pathlib import Path
from typing import Any

from backend.record.loader import (
    Record,
    format_months,
    job_months,
    load_record,
    tool_months,
    total_months,
)


def export_site(record: Record, today: date) -> dict[str, Any]:
    profile = record.profile.model_dump(
        exclude={"education", "certifications", "skills", "soft_skills"}
    )
    jobs = []
    for job in record.jobs:
        months = len(job_months(job, today))
        jobs.append(
            {
                **job.model_dump(exclude={"results"}),
                "results": [{"id": r.id, "text": r.text} for r in job.results],
                "current": job.end is None,
                "months": months,
                "duration": format_months(months),
            }
        )
    total = len(total_months(record.jobs, today))
    return {
        "generated_at": f"{today:%Y-%m}",
        "profile": profile,
        "jobs": jobs,
        "education": [e.model_dump() for e in record.profile.education],
        "certifications": [c.model_dump() for c in record.profile.certifications],
        "skills": [s.model_dump(exclude={"id"}) for s in record.profile.skills],
        "totals": {
            "months": total,
            "duration": format_months(total),
            "companies": len({j.company for j in record.jobs}),
        },
        "tools": [
            {
                "name": tool,
                "months": len(months),
                "job_ids": [j.id for j in record.jobs if tool in j.stack],
            }
            for tool, months in tool_months(record, today)
        ],
    }


def write_export(out: Path, today: date | None = None) -> dict[str, Any]:
    data = export_site(load_record(), today or date.today())
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n")
    return data
