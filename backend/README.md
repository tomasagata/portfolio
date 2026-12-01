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
| `uv run backend serve --reload` | API on http://localhost:8000 (docs at `/docs`) |
| `uv run pytest` | Tests (no API calls) |
| `uv run ruff check` | Lint |
