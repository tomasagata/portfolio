// What /experience shows. Hand-written for the site: shorter than the CV on purpose, so it can
// drift from record/*.yaml (which feeds the backend's fit check only). Update both when a job
// changes. Durations, bars and per-tool years are computed from the dates and stacks below.

import {
  siAnsible,
  siC,
  siClaude,
  siDocker,
  siFastapi,
  siGithubactions,
  siGitlab,
  siGo,
  siGrafana,
  siHelm,
  siHuawei,
  siKubernetes,
  siPostgresql,
  siPrometheus,
  siPython,
  siTelegram,
  siTerraform,
} from 'simple-icons'
import awsLogo from '../assets/logos/aws.svg'
import ebpfLogo from '../assets/logos/ebpf.png'
import uvaLogo from '../assets/logos/uva.svg'
import { monthRange, monthYear, yearRange } from '../fit/format.ts'

/**
 * A logo: a Simple Icons glyph (single SVG path on a 24-unit grid, drawn in its brand colour), or
 * an image file in src/assets/logos/. SVG files carry their own dark-mode colours.
 */
export type Logo = { path: string; hex: string } | { src: string }

/* ---------- Durations ---------- */

/** Months since year 0 for "YYYY-MM". */
const monthIndex = (value: string) => Number(value.slice(0, 4)) * 12 + Number(value.slice(5, 7)) - 1

/**
 * The months a job covers, counted like the backend does: a finished job counts its start and
 * end months, a current one every month before the build's.
 */
function monthsOf(start: string, end: string | null): Set<number> {
  const last = end ? monthIndex(end) : monthIndex(__BUILD_MONTH__) - 1
  const months = new Set<number>()
  for (let m = monthIndex(start); m <= last; m++) months.add(m)
  return months
}

/** "5+" for 62 months, "5" for 60. */
function yearsLabel(months: number): string {
  const years = Math.floor(months / 12)
  return `${years}${months % 12 ? '+' : ''}`
}

/** Compact duration for tight spots: "5 mo", "1.8 yrs", "3 yrs". */
function shortDuration(months: number): string {
  if (months < 12) return `${months} mo`
  const years = Math.round((months / 12) * 10) / 10
  return `${years} yr${years === 1 ? '' : 's'}`
}

/* ---------- Tools ---------- */

/** Logos by tool name. Tools not listed show their short mark. */
const toolLogos: Record<string, Logo> = {
  Ansible: siAnsible,
  'AWS EKS': { src: awsLogo },
  C: siC,
  'Claude Code': siClaude,
  Docker: siDocker,
  eBPF: { src: ebpfLogo },
  FastAPI: siFastapi,
  'GitHub Actions': siGithubactions,
  'GitLab CI': siGitlab,
  Go: siGo,
  Grafana: siGrafana,
  Helm: siHelm,
  'Huawei Cloud': siHuawei,
  Kubernetes: siKubernetes,
  PostgreSQL: siPostgresql,
  Prometheus: siPrometheus,
  Python: siPython,
  Telegram: siTelegram,
  Terraform: siTerraform,
}

/** Short marks, shown when a tool has no logo. */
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
  Telegram: 'Tg',
  Terraform: 'Tf',
}

/** A tool's badge: its logo if there is one, its short mark otherwise. */
export type ToolBadge = { name: string; mark: string; logo: Logo | null }

const badge = (name: string): ToolBadge => ({
  name,
  mark: marks[name] ?? name.slice(0, 2),
  logo: toolLogos[name] ?? null,
})

/* ---------- Jobs ---------- */

type JobSource = {
  company: string
  /** For tight spots: the Years card bars, the timeline rail and the stack table header. */
  short?: string
  logo?: Logo
  /** Two or three letters shown when there's no logo. */
  monogram: string
  role: string
  /** YYYY-MM */
  start: string
  /** YYYY-MM, or null for the current job. */
  end: string | null
  /** One line on what the job was. */
  about: string
  /** What I did there, two or three sentences. */
  summary?: string
  /** One line each, ideally under ~90 characters. */
  results: string[]
  stack: string[]
}

/** Newest first. */
const sources: JobSource[] = [
  {
    company: 'University of Amsterdam',
    short: 'UvA',
    logo: { src: uvaLogo },
    monogram: 'UvA',
    role: 'Lead Software Engineer',
    start: '2025-03',
    end: null,
    about: 'Leading Loom, an open-source project that brings VNF workloads natively to Kubernetes.',
    results: [
      'Rewrote the platform in Go with a C/eBPF plugin: RTT 100 ms → 0.1 ms, deploys 35 s → 1.5 s',
      "Lead a 3-engineer team building Loom's event-driven architecture",
      'Own team delivery: 16 releases, 4 of them business-critical',
      'Designed real-time data-plane telemetry on Prometheus and Grafana',
      'Led 2 live partner demos, including a booth at Supercomputing 2026',
    ],
    stack: [
      'Go',
      'Python',
      'C',
      'eBPF',
      'Kubernetes',
      'Docker',
      'Helm',
      'Prometheus',
      'Grafana',
      'GitHub Actions',
      'GitLab CI',
      'AWS EKS',
      'Terraform',
      'Ansible',
      'Claude Code',
    ],
  },
  {
    company: 'Huawei',
    logo: siHuawei,
    monogram: 'Hw',
    role: 'Cloud Solutions Engineer Intern',
    start: '2024-04',
    end: '2024-08',
    about: 'Helped Huawei Cloud customers design, migrate, cut costs and automate their infrastructure.',
    results: [
      "Halved a customer's AI infrastructure costs, helping close a $360K ARR contract",
      "Migrated a client's on-premise services to the cloud with Terraform and Ansible",
    ],
    stack: ['Huawei Cloud', 'Terraform', 'Ansible'],
  },
  {
    company: 'Efege',
    monogram: 'Ef',
    role: 'Software Engineer',
    start: '2021-04',
    end: '2024-03',
    about: 'Built and ran a platform for remote monitoring of Windows and Linux machines.',
    results: [
      'Built the monitoring platform on Python/FastAPI, PostgreSQL and Telegram alerts',
      'Kept worker uptime above 99%; hardware problems detected in seconds, not hours',
      'Built a GPU controller that auto-tunes memory clocks to prevent throttling',
    ],
    stack: ['Python', 'FastAPI', 'PostgreSQL', 'Telegram'],
  },
]

export type Job = {
  company: string
  short: string
  logo: Logo | null
  monogram: string
  role: string
  dates: string
  length: string
  /** Bar width on the Years card, relative to the longest stint. */
  bar: string
  current: boolean
  about: string | null
  summary: string | null
  results: string[]
  stack: string[]
}

const jobMonths = sources.map((s) => monthsOf(s.start, s.end))
const longest = Math.max(1, ...jobMonths.map((m) => m.size))

export const jobs: Job[] = sources.map((s, i) => ({
  company: s.company,
  short: s.short ?? s.company,
  logo: s.logo ?? null,
  monogram: s.monogram,
  role: s.role,
  dates: monthRange(s.start, s.end),
  length: shortDuration(jobMonths[i].size),
  bar: `${Math.max(6, Math.round((jobMonths[i].size / longest) * 100))}%`,
  current: s.end === null,
  about: s.about,
  summary: s.summary ?? null,
  results: s.results,
  stack: s.stack,
}))

const allMonths = new Set(jobMonths.flatMap((m) => [...m]))

export const totals = {
  years: yearsLabel(allMonths.size),
  companies: String(new Set(sources.map((s) => s.company)).size),
}

/* ---------- Current company ---------- */

const now = sources[0]

export const current = {
  company: now.company,
  logo: now.logo ?? null,
  monogram: now.monogram,
  role: now.role,
  location: 'Amsterdam · Remote',
  since: `Since ${monthYear(now.start)}`,
  tenure: jobs[0].length,
  about:
    'Loom is an open-source platform that runs virtual network functions natively on Kubernetes, ' +
    'with seamless scaling, deployment and hardware offloading.',
  facts: [
    { k: 'TEAM', v: 'Loom, 3 engineers' },
    { k: 'WHERE', v: 'Amsterdam, remote from Buenos Aires' },
    { k: 'SCOPE', v: 'Architecture, code review, CI/CD and releases' },
  ],
  now: [
    {
      title: 'Loom platform',
      body: 'Go microservices with a C/eBPF data plane for network functions on Kubernetes',
      status: 'In progress',
    },
    {
      title: 'Supercomputing 2026 demo',
      body: 'Joint live booth demo with partner Fortaegis at SC26',
      status: 'Shipped',
    },
    {
      title: 'Go-to-market with Ericsson',
      body: 'Working with partner Ericsson on bringing Loom to market',
      status: 'In progress',
    },
  ],
  /** Shown when there are no projects. */
  results: now.results,
  tools: now.stack.map(badge),
}

/* ---------- Degrees & certifications ---------- */

export type Degree = {
  name: string
  /** On the Degrees & certs card. */
  short: string
  school: string
  years: string
  year: string
  focus: string | null
}

const degree = (
  name: string,
  short: string,
  school: string,
  start: string,
  end: string,
  focus: string | null = null,
): Degree => ({
  name,
  short,
  school,
  years: yearRange(start, end),
  year: end.slice(0, 4),
  focus,
})

export const degrees: Degree[] = [
  degree(
    "Master's, Security and Network Engineering",
    'MSc Security & Network Engineering',
    'University of Amsterdam',
    '2024-09',
    '2025-08',
  ),
  degree(
    "Engineer's Degree, Computer Engineering",
    'Computer Engineering',
    'Universidad Católica Argentina',
    '2019-03',
    '2024-07',
  ),
]

export type Cert = {
  name: string
  issuer: string
  year: string
  /** e.g. "valid until 2028" */
  expires: string | null
  id: string | null
  verifyUrl: string | null
}

/** Newest first. */
export const certs: Cert[] = []

/* ---------- Roles & stack ---------- */

export type Tool = ToolBadge & {
  years: string
  months: number
  /** One entry per job, same order as `jobs`. */
  usedAt: boolean[]
}

export type Area = { name: string; role: string; tools: Tool[] }

function tool(name: string): Tool {
  const usedAt = sources.map((s) => s.stack.includes(name))
  const months = new Set(jobMonths.filter((_, i) => usedAt[i]).flatMap((m) => [...m])).size
  return { ...badge(name), years: shortDuration(months), months, usedAt }
}

const area = (name: string, role: string, tools: string[]): Area => ({ name, role, tools: tools.map(tool) })

export const areas: Area[] = [
  area('Backend', 'Backend Engineer', ['Go', 'Python', 'FastAPI', 'PostgreSQL']),
  area('Platform & Infra', 'Platform / Infra Engineer', [
    'Kubernetes',
    'Docker',
    'Helm',
    'Terraform',
    'Ansible',
    'AWS EKS',
    'GitHub Actions',
  ]),
  area('Networking & Observability', 'Systems Engineer', ['C', 'eBPF', 'Prometheus', 'Grafana']),
]

/** The strip of eight on the Roles & stack card: the most used tools across the areas. */
export const topTools = areas
  .flatMap((a) => a.tools)
  .filter((t, i, all) => all.findIndex((u) => u.name === t.name) === i)
  .sort((a, b) => b.months - a.months)
  .slice(0, 8)
