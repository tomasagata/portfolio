# tomasagata.dev

Portfolio site (`frontend/`, static, Cloudflare Pages) and fit-check API (`backend/`, FastAPI +
Postgres). Both run from one career record: `backend/data/record/*.yaml`.

## Updating the CV

Edit the YAML and push to `main`. The **Site** workflow (`.github/workflows/site.yml`) then:

1. **Checks the record.** The backend tests load it through the Pydantic models, so a missing
   field, a date that isn't `YYYY-MM` or a duplicate id fails the run before anything deploys.
2. **Exports it.** `backend export-site` writes `frontend/src/content/record.generated.json`
   with durations and totals computed by the same code the fit check uses.
3. **Renders the CV.** `cv/cv.typ` (Typst) turns that JSON into `cv.pdf`.
4. **Builds the site.** The home intro, the experience page and the Download CV link all come
   from the export. If a tool in `areas` (in `frontend/src/content/experience.ts`) isn't in any
   job's `stack`, the build fails and says which one.
5. **Deploys** to Cloudflare Pages, and optionally **re-embeds** the record for the backend.

Pull requests run steps 1 to 4 only. A run on the 1st of every month keeps durations like
"1.8 yrs" current, since they're computed at build time.

| File | What it holds |
|---|---|
| `profile.yaml` | Name, headline, tagline, contact links, summary, education, certifications, skills |
| `jobs.yaml` | Jobs, newest first: dates, stack, result bullets, and optional `about`, `summary`, `team`, `reports_to`, `scope`, `projects` for the experience page |
| `apps.yaml` | Live apps the fit report can point to |

What stays hand-written in the frontend: which tools go in which area on the Roles & stack card,
their short marks (`K8s`, `Py`), and page copy in `frontend/src/content/`.

## Setting up CI

In the GitHub repo, **Settings → Secrets and variables → Actions**:

| Name | Kind | Value |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | secret | API token with **Cloudflare Pages: Edit** |
| `CLOUDFLARE_ACCOUNT_ID` | secret | Your Cloudflare account id |
| `CF_PAGES_PROJECT` | variable | Pages project name. Deploys are skipped until this is set |
| `BACKEND_INGEST` | variable | `true` to re-embed on every run (off until the backend DB exists) |
| `DATABASE_URL` | secret | Production Postgres URL (only with `BACKEND_INGEST`) |
| `GOOGLE_API_KEY` | secret | Gemini key for embeddings (only with `BACKEND_INGEST`) |

The workflow uploads the build itself (Direct Upload). If the Pages project is connected to Git,
turn off its automatic builds, or create a new Direct Upload project: Cloudflare's own build
doesn't run the export or Typst.

Ingestion only embeds chunks that are new or changed. The backend reads the YAML from disk on
every fit check, so a redeployed backend picks up CV changes without any other step.

## Local development

Needs [uv](https://docs.astral.sh/uv/), Node 24, and [Typst](https://typst.app) for the PDF
(`brew install typst`).

```sh
cd frontend
npm install
npm run dev      # exports the record first; no Typst needed
npm run build    # exports the record, renders public/cv.pdf, builds build/client
npm run cv       # just the PDF
```

See `backend/README.md` for the API, ingestion and evals.
