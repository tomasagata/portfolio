"""Command line entry point: `uv run backend <command>`."""

import argparse


def check() -> None:
    """Confirm the database is reachable and pgvector is enabled."""
    from backend.db import ensure_extension

    print(f"Postgres OK, pgvector {ensure_extension()}")


def serve(reload: bool) -> None:
    import uvicorn

    uvicorn.run("backend.api.app:app", reload=reload)


def main() -> None:
    parser = argparse.ArgumentParser(prog="backend")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("check", help="check the database connection and pgvector")
    serve_cmd = commands.add_parser("serve", help="run the API on localhost:8000")
    serve_cmd.add_argument("--reload", action="store_true", help="restart on code changes")

    args = parser.parse_args()
    match args.command:
        case "check":
            check()
        case "serve":
            serve(args.reload)
