// How each job reads on the site. The career record (backend/data/record/jobs.yaml) holds the
// facts and the full CV wording; this file holds the shorter site versions, keyed by job `id`.
//
// The build fails if a job in the record has no entry here, if an entry names a job the record
// doesn't have, or if a highlight points at a result id the job doesn't have. So adding a job to
// the CV, or renaming or dropping a result, tells you which site copy to update.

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

/**
 * A logo: a Simple Icons glyph (single SVG path on a 24-unit grid, drawn in its brand colour), or
 * an image file, e.g. `import uvaLogo from '../assets/logos/uva.svg'` then `{ src: uvaLogo }`.
 */
export type Logo = { path: string; hex: string } | { src: string }

export type Highlight = {
  /** The result id in jobs.yaml this shortens. */
  result: string
  /** One line, ideally under ~90 characters. */
  text: string
}

export type JobCopy = {
  /** Display name for cards and tables. */
  name: string
  /** Company logo. Without one, `monogram` is shown. */
  logo?: Logo
  /** Two or three letters shown when there's no logo. */
  monogram: string
  /** One line on what the job was, above "What I did". Falls back to the record's `about`. */
  blurb?: string
  /** Shown instead of the CV results, in this order. */
  highlights: Highlight[]
}

export const jobCopy: Record<string, JobCopy> = {
  uva: {
    name: 'University of Amsterdam',
    monogram: 'UvA',
    blurb: 'Leading Loom, an open-source project that brings VNF workloads natively to Kubernetes.',
    highlights: [
      {
        result: 'uva-go-ebpf-rewrite',
        text: 'Rewrote the platform in Go with a C/eBPF plugin: RTT 100 ms → 0.1 ms, deploys 35 s → 1.5 s',
      },
      { result: 'uva-team-lead', text: "Lead a 3-engineer team building Loom's event-driven architecture" },
      { result: 'uva-delivery', text: 'Own team delivery: 16 releases, 4 of them business-critical' },
      { result: 'uva-telemetry', text: 'Designed real-time data-plane telemetry on Prometheus and Grafana' },
      { result: 'uva-demos', text: 'Led 2 live partner demos, including a booth at Supercomputing 2026' },
    ],
  },
  huawei: {
    name: 'Huawei',
    logo: siHuawei,
    monogram: 'Hw',
    blurb: 'Helped Huawei Cloud customers design, migrate, cut costs and automate their infrastructure.',
    highlights: [
      {
        result: 'huawei-ai-cost-poc',
        text: "Halved a customer's AI infrastructure costs, helping close a $360K ARR contract",
      },
      { result: 'huawei-migration', text: "Migrated a client's on-premise services to the cloud with Terraform and Ansible" },
    ],
  },
  efege: {
    name: 'Efege',
    monogram: 'Ef',
    blurb: 'Built and ran a platform for remote monitoring of Windows and Linux machines.',
    highlights: [
      { result: 'efege-monitoring', text: 'Built the monitoring platform on Python/FastAPI, PostgreSQL and Telegram alerts' },
      { result: 'efege-uptime', text: 'Kept worker uptime above 99%; hardware problems detected in seconds, not hours' },
      { result: 'efege-gpu-controller', text: 'Built a GPU controller that auto-tunes memory clocks to prevent throttling' },
    ],
  },
}

/** Tool logos by the tool's name in jobs.yaml. Tools not listed keep their text mark. */
export const toolLogos: Record<string, Logo> = {
  Ansible: siAnsible,
  C: siC,
  'Claude Code': siClaude,
  Docker: siDocker,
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
