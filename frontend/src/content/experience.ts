// What /experience shows, built from the career record (./record.ts). Facts come from the YAML;
// the wording for each job comes from ./presentation.ts, and the presentation choices below
// (which tools go in which area, their short marks) are written here.

import { monthRange, monthYear, yearRange } from '../fit/format.ts'
import { jobCopy, toolLogos, type JobCopy, type Logo } from './presentation.ts'
import { record, shortDuration, yearsLabel, type RecordJob } from './record.ts'

/* ---------- Presentation config ---------- */

/** Short marks for tool badges. Tools not listed get their initials. */
const marks: Record<string, string> = {
  'AWS EKS': 'EKS',
  'Claude Code': 'CC',
  'GitHub Actions': 'GH',
  'GitLab CI': 'GL',
  'Huawei Cloud': 'HC',
  Ansible: 'An',
  C: 'C',
  Docker: 'Dk',
  eBPF: 'eB',
  FastAPI: 'FA',
  Go: 'Go',
  Grafana: 'Gf',
  Helm: 'Hm',
  Kubernetes: 'K8s',
  PostgreSQL: 'Pg',
  Prometheus: 'Pr',
  Python: 'Py',
  Terraform: 'Tf',
}

/**
 * The areas on the Roles & stack card and table. Tool names must match a job's `stack` in
 * jobs.yaml exactly; a name that doesn't fails the build.
 */
const areaConfig = [
  { name: 'Backend', role: 'Backend Engineer', tools: ['Go', 'Python', 'FastAPI', 'PostgreSQL'] },
  {
    name: 'Platform & Infra',
    role: 'Platform / Infra Engineer',
    tools: ['Kubernetes', 'Docker', 'Helm', 'Terraform', 'Ansible', 'AWS EKS', 'GitHub Actions'],
  },
  {
    name: 'Networking & Observability',
    role: 'Systems Engineer',
    tools: ['C', 'eBPF', 'Prometheus', 'Grafana'],
  },
]

/* ---------- Built from the record ---------- */

/** Prerendering reports only "500" for a thrown error, so print the reason for the build log. */
function fail(message: string): never {
  console.error(message)
  throw new Error(message)
}

const recordIds = new Set(record.jobs.map((j) => j.id))
for (const id of Object.keys(jobCopy)) {
  if (!recordIds.has(id)) {
    fail(`content/presentation.ts has copy for job "${id}", which backend/data/record/jobs.yaml doesn't have.`)
  }
}

/** The site copy for a job, checked against the job's results in the record. */
function copyFor(job: RecordJob): JobCopy {
  const copy = jobCopy[job.id]
  if (!copy) {
    fail(
      `Job "${job.id}" (${job.company}) in backend/data/record/jobs.yaml has no entry in ` +
        `content/presentation.ts. Add its display name and highlights there.`,
    )
  }
  const resultIds = new Set(job.results.map((r) => r.id))
  for (const h of copy.highlights) {
    if (!resultIds.has(h.result)) {
      fail(
        `content/presentation.ts: a "${job.id}" highlight points at result "${h.result}", which that job ` +
          `in backend/data/record/jobs.yaml doesn't have. Its results: ${[...resultIds].join(', ')}`,
      )
    }
  }
  return copy
}

const markFor = (name: string) =>
  marks[name] ??
  (name.includes(' ')
    ? name
        .split(/\s+/)
        .map((w) => w[0])
        .join('')
        .slice(0, 3)
    : name.slice(0, 2))

/** A tool's badge: its logo if there is one, its short mark otherwise. */
export type ToolBadge = { name: string; mark: string; logo: Logo | null }

const badge = (name: string): ToolBadge => ({ name, mark: markFor(name), logo: toolLogos[name] ?? null })

export type Job = {
  company: string
  logo: Logo | null
  monogram: string
  role: string
  dates: string
  length: string
  /** Bar width on the Years card, relative to the longest stint. */
  bar: string
  current: boolean
  /** One line on what the job was. */
  about: string | null
  /** What I did there. */
  summary: string | null
  /** Short site versions of the CV results. */
  results: string[]
  stack: string[]
}

const longest = Math.max(1, ...record.jobs.map((j) => j.months))

/** Newest first. */
export const jobs: Job[] = record.jobs.map((j) => {
  const copy = copyFor(j)
  return {
    company: copy.name,
    logo: copy.logo ?? null,
    monogram: copy.monogram,
    role: j.role,
    dates: monthRange(j.start, j.end),
    length: shortDuration(j.months),
    bar: `${Math.max(6, Math.round((j.months / longest) * 100))}%`,
    current: j.current,
    about: copy.blurb ?? j.about,
    summary: j.summary,
    results: copy.highlights.map((h) => h.text),
    stack: j.stack,
  }
})

export const totals = {
  years: yearsLabel(record.totals.months),
  companies: String(record.totals.companies),
}

/** The current job, or the latest one if there's no current job. */
const now = record.jobs.find((j) => j.current) ?? record.jobs[0]
const nowCopy = copyFor(now)

export const current = {
  company: nowCopy.name,
  logo: nowCopy.logo ?? null,
  monogram: nowCopy.monogram,
  role: now.role,
  location: now.location,
  since: now.current ? `Since ${monthYear(now.start)}` : monthRange(now.start, now.end),
  tenure: shortDuration(now.months),
  about: nowCopy.blurb ?? now.about ?? now.summary,
  facts: [
    { k: 'TEAM', v: now.team },
    { k: 'REPORTS TO', v: now.reports_to },
    { k: 'WHERE', v: now.location },
    { k: 'SCOPE', v: now.scope },
  ].filter((f): f is { k: string; v: string } => Boolean(f.v)),
  now: now.projects,
  /** Shown when there are no projects. */
  results: nowCopy.highlights.map((h) => h.text),
  tools: now.stack.map(badge),
}

export type Degree = { name: string; school: string; years: string; year: string; focus: string | null }

export const degrees: Degree[] = record.education.map((e) => ({
  name: e.degree,
  school: e.school,
  years: yearRange(e.start, e.end),
  year: e.end.slice(0, 4),
  focus: e.focus,
}))

export type Cert = {
  name: string
  issuer: string
  year: string
  expires: string | null
  id: string | null
  verifyUrl: string | null
}

export const certs: Cert[] = record.certifications.map((c) => ({
  name: c.name,
  issuer: c.issuer,
  year: String(c.year),
  expires: c.expires ? `valid until ${c.expires}` : null,
  id: c.credential_id,
  verifyUrl: c.verify_url,
}))

export type Tool = ToolBadge & {
  years: string
  months: number
  /** One entry per job, same order as `jobs`. */
  usedAt: boolean[]
}

export type Area = { name: string; role: string; tools: Tool[] }

const toolsByName = new Map(record.tools.map((t) => [t.name, t]))

function tool(name: string): Tool {
  const t = toolsByName.get(name)
  if (!t) {
    fail(
      `content/experience.ts lists "${name}", which no job's stack in backend/data/record/jobs.yaml has. ` +
        `Known tools: ${[...toolsByName.keys()].join(', ')}`,
    )
  }
  return {
    ...badge(name),
    years: shortDuration(t.months),
    months: t.months,
    usedAt: record.jobs.map((j) => t.job_ids.includes(j.id)),
  }
}

export const areas: Area[] = areaConfig.map((a) => ({ ...a, tools: a.tools.map(tool) }))

/** The strip of eight on the Roles & stack card: the most used tools across the areas. */
export const topTools = areas
  .flatMap((a) => a.tools)
  .filter((t, i, all) => all.findIndex((u) => u.name === t.name) === i)
  .sort((a, b) => b.months - a.months)
  .slice(0, 8)
