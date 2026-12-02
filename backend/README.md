# Backend

FastAPI service behind the fit check: it stores the career record as embeddings in Postgres
(pgvector), retrieves evidence for each job requirement, and asks Gemini to grade the fit.

## Setup

1. Start Postgres with pgvector: `docker compose up -d`
2. `cp .env.example .env` and set `GOOGLE_API_KEY` (from https://aistudio.google.com/apikey).
   It comes with Cloudflare's always-pass Turnstile test secret, which pairs with the frontend's
   default test sitekey. If you already have a `.env`, copy the `TURNSTILE_SECRET_KEY` line into
   it: without it, `/fit` and `/contact` refuse every request.
3. `uv run backend check`: confirms the database is reachable and pgvector is enabled

## Commands

| Command | What it does |
|---|---|
| `uv run backend check` | Database and pgvector check |
| `uv run backend ingest [--rebuild]` | Embed the career record (`record/*.yaml` at the repo root) |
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
| `POST /contact` `{topic, name, email, company, message, report_slug}` | Emails the message to `CONTACT_TO` with Reply-To set to the visitor. 2 emails a minute across all visitors and 3 an hour per IP; 503 when the email isn't sent |
| `GET /reports/{slug}` | A saved report for the share page (`{slug, created_at, report}`); 404 if unknown |
| `GET /health` | Liveness check |

## Connecting the frontend

The frontend calls this API at `VITE_API_URL` (default `http://localhost:8000`; see
`frontend/.env.example`). The API only accepts browser requests from `CORS_ORIGINS`, a JSON list
that defaults to `["http://localhost:5173"]`. In production set both: CI builds the site with
`VITE_API_URL` taken from the `API_URL` repo variable (see the root `README.md`), and the backend
needs the site's origin, e.g. `CORS_ORIGINS='["https://tomasagata.dev"]'`.

## Turnstile

`POST /fit` and `POST /contact` need a Cloudflare Turnstile token in the `X-Turnstile-Token`
header. The server confirms it with Siteverify, along with the form's action (`fit` or
`contact`), before anything else runs; a failed check is a 403. Without `TURNSTILE_SECRET_KEY`,
both endpoints answer 503.

## Production setup (Cloudflare)

1. **Turnstile:** Turnstile → Add widget, mode **Managed**, hostnames `tomasagata.dev` and
   `localhost`. One widget serves both forms. Put the sitekey in the GitHub variable
   `TURNSTILE_SITE_KEY` (used when the site is built) and the secret in `TURNSTILE_SECRET_KEY` on
   the backend host.
2. **Email sending:** Compute → Email Service → Email Sending → Onboard Domain, for
   `tomasagata.dev` (adds DNS records under `cf-bounce`). On the Workers Free plan, also add and
   verify `contact@tomasagata.dev` as a destination address, since only verified addresses can
   receive mail there.
3. **API token:** My Profile → API Tokens, with the **Email Sending: Edit** permission on the
   account. Set `CLOUDFLARE_EMAIL_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` on the backend host.
