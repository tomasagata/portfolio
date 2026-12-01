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
        "--kind", choices=["profile", "job", "result", "skill", "education", "app"]
    )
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
        case "serve":
            serve(args.reload)
