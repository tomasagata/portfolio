"""Command line entry point: `uv run backend <command>`."""

import argparse


def check() -> None:
    """Confirm the database is reachable and pgvector is enabled."""
    from backend.db import ensure_extension

    print(f"Postgres OK, pgvector {ensure_extension()}")


def ingest(rebuild: bool) -> None:
    from backend.rag.ingest import ingest as run_ingest

    stats = run_ingest(rebuild=rebuild)
    print(
        f"{stats.total} chunks: {stats.embedded} embedded, {stats.unchanged} unchanged, "
        f"{stats.deleted} deleted"
    )


def search(query: str, k: int, kind: str | None) -> None:
    from backend.rag.retrieve import search as run_search

    for hit in run_search(query, k=k, kind=kind):
        doc = hit.document
        print(f"{hit.similarity:.3f}  [{doc.metadata['kind']}] {doc.id}")
        print(f"       {doc.page_content}\n")


def fit(path: str, as_json: bool, verbose: bool) -> None:
    import sys
    from pathlib import Path

    from backend.fit.pipeline import run_fit_check

    text = sys.stdin.read() if path == "-" else Path(path).read_text()
    run = run_fit_check(text)
    report = run.report
    if as_json:
        print(report.model_dump_json(indent=2))
        return

    print(f"{report.role} at {report.company}\n{report.headline}  {report.counts}\n")
    for i, (req, hits) in enumerate(zip(report.requirements, run.hits), 1):
        print(f"{i}. {req.status.upper():8} [{req.priority}] {req.req}")
        print(f"   {req.detail}")
        print(f"   cites: {', '.join(e.id for e in req.evidence) or '-'}")
        if verbose:
            found = ", ".join(f"{h.document.id} {h.similarity:.2f}" for h in hits)
            print(f"   retrieved: {found}")
        print()
    print(f"Resume summary: {report.resume.summary}")
    for role in report.resume.relevant:
        print(f"  {role.title}, {role.company}: {len(role.bullets)} bullets")


def export_site(out: str) -> None:
    from pathlib import Path

    from backend.record.export import write_export

    data = write_export(Path(out))
    print(
        f"Wrote {out}: {len(data['jobs'])} jobs, {len(data['tools'])} tools, "
        f"{data['totals']['duration']} total"
    )


def serve(reload: bool) -> None:
    import uvicorn

    uvicorn.run("backend.api.app:app", reload=reload)


def main() -> None:
    parser = argparse.ArgumentParser(prog="backend")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("check", help="check the database connection and pgvector")
    ingest_cmd = commands.add_parser("ingest", help="embed the career record into the database")
    ingest_cmd.add_argument(
        "--rebuild", action="store_true", help="drop and re-embed everything (after a size change)"
    )
    search_cmd = commands.add_parser("search", help="show the chunks closest to a query")
    search_cmd.add_argument("query")
    search_cmd.add_argument("-k", type=int, default=5, help="number of results (default 5)")
    search_cmd.add_argument(
        "--kind", choices=["profile", "job", "result", "skill", "education", "certification", "app"]
    )
    fit_cmd = commands.add_parser("fit", help="run a fit check on a job description file")
    fit_cmd.add_argument("path", help="text file with the job description, or - for stdin")
    fit_cmd.add_argument("--json", action="store_true", help="print the API response")
    fit_cmd.add_argument("--verbose", action="store_true", help="show what retrieval found")
    export_cmd = commands.add_parser(
        "export-site", help="write the record as JSON for the site and the PDF CV"
    )
    export_cmd.add_argument("out", help="path of the JSON file to write")
    serve_cmd = commands.add_parser("serve", help="run the API on localhost:8000")
    serve_cmd.add_argument("--reload", action="store_true", help="restart on code changes")

    args = parser.parse_args()
    match args.command:
        case "check":
            check()
        case "ingest":
            ingest(args.rebuild)
        case "search":
            search(args.query, args.k, args.kind)
        case "fit":
            fit(args.path, args.json, args.verbose)
        case "export-site":
            export_site(args.out)
        case "serve":
            serve(args.reload)
