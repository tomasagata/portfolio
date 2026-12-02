# Backend

FastAPI service behind the fit check: it stores the career record as embeddings in Postgres
(pgvector), retrieves evidence for each job requirement, and asks Gemini to grade the fit.

## Setup

1. Start Postgres with pgvector: `docker compose up -d`
2. `cp .env.example .env` and set `GOOGLE_API_KEY` (from https://aistudio.google.com/apikey)
3. `uv run backend check`: confirms the database is reachable and pgvector is enabled

## Commands

| Command | What it does |
|---|---|
| `uv run backend check` | Database and pgvector check |
| `uv run backend ingest [--rebuild]` | Embed the career record (`record/*.yaml` at the repo root) |
| `uv run backend export-site out.json` | Write the record as JSON for the site and the PDF CV (the frontend build runs this) |
| `uv run backend search "query"` | Show the record chunks closest to a query |
| `uv run backend fit path/to/jd.md` | Run a fit check from the command line |
| `uv run backend serve --reload` | API on http://localhost:8000 (docs at `/docs`) |
| `uv run pytest` | Tests (no API calls) |
| `uv run python tests/evals/run_evals.py` | Score the fit check on saved job descriptions (calls Gemini) |
| `uv run ruff check` | Lint |

## API

| Endpoint | What it does |
|---|---|
| `POST /fit` `{"job_description": "..."}` | Runs a fit check (~25s), saves it, returns `{slug, report}`. 50 to 20,000 characters; 5 per IP per hour; 503 when the model is busy |
| `GET /reports/{slug}` | A saved report for the share page (`{slug, created_at, report}`); 404 if unknown |
| `GET /health` | Liveness check |

## Connecting the frontend

The frontend calls this API at `VITE_API_URL` (default `http://localhost:8000`; see
`frontend/.env.example`). The API only accepts browser requests from `CORS_ORIGINS`, a JSON list
that defaults to `["http://localhost:5173"]`. In production set both, e.g.
`CORS_ORIGINS='["https://tomasagata.dev"]'`.
