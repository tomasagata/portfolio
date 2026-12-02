# tomasagata.dev

Portfolio site (`frontend/`, static, Cloudflare Pages) and fit-check API (`backend/`, FastAPI +
Postgres).

## Where content lives

- **Site pages** are hand-written in `frontend/src/content/` (experience page, current role,
  degrees, tool areas) and `frontend/src/site.ts` (name, tagline, home intro, links). The copy is
  shorter than the CV on purpose. Durations on the experience page are computed from the dates
  there, as of the month the site was built.
- **The CV PDF** is `frontend/public/cv.pdf`, a committed file. Replace it when the CV changes.
- **The career record**, `record/*.yaml`, feeds the backend only: fit checks, fit reports and
  resume tailoring. The backend tests load it through the Pydantic models, so a missing field, a
  date that isn't `YYYY-MM` or a duplicate id fails CI.

The site and the record are separate, so when a job or date changes, update both.

| File | What it holds |
|---|---|
| `record/profile.yaml` | Name, headline, contact links, summary, education, certifications, skills, soft skills |
| `record/jobs.yaml` | Jobs, newest first: dates, stack, result bullets with tools and soft skills, optional `about` and `summary` |
| `record/apps.yaml` | Live apps the fit report can point to |

## CI

| Workflow | Runs on | Does |
|---|---|---|
| **Frontend** (`.github/workflows/frontend.yml`) | `frontend/**` | Lint and build; on `main`, deploy to Cloudflare Pages |
| **Backend** (`.github/workflows/backend.yml`) | `backend/**`, `record/**` | Ruff and pytest; on `main`, optionally re-embed the record |

Pull requests run the build and tests only.

## Setting up CI

In the GitHub repo, **Settings → Secrets and variables → Actions**:

| Name | Kind | Value |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | secret | API token with **Cloudflare Pages: Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | secret | Your Cloudflare account id |
| `CF_PAGES_PROJECT` | variable | Pages project name. Deploys are skipped until this is set |
| `API_URL` | variable | Backend base URL, e.g. `https://api.tomasagata.dev`. Built into the site, so rerun the Frontend workflow after changing it. Deploys fail until this is set |
| `TURNSTILE_SITE_KEY` | variable | Cloudflare Turnstile sitekey for the fit check and contact form (see `backend/README.md`) |
| `BACKEND_INGEST` | variable | `true` to re-embed on every run (off until the backend DB exists) |
| `DATABASE_URL` | secret | Production Postgres URL (only with `BACKEND_INGEST`) |
| `GOOGLE_API_KEY` | secret | Gemini key for embeddings (only with `BACKEND_INGEST`) |

The Frontend workflow uploads the build itself (Direct Upload). If the Pages project is connected to Git,
turn off its automatic builds, or create a new Direct Upload project.

Ingestion only embeds chunks that are new or changed. The backend reads the YAML from disk on
every fit check, so a redeployed backend picks up CV changes without any other step.

## Local development

Needs Node 24 for the site and [uv](https://docs.astral.sh/uv/) for the backend.

```sh
cd frontend
npm install
npm run dev      # or: npm run build
```

See `backend/README.md` for the API, ingestion and evals.
