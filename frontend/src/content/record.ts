// The career record (backend/data/record/*.yaml), exported by `backend export-site` before every
// dev and build run (see package.json). Edit the YAML, not the generated JSON.

import data from './record.generated.json'

export type RecordResult = { id: string; text: string }

export type RecordProject = { title: string; body: string; status: string }

export type RecordJob = {
  id: string
  company: string
  role: string
  location: string
  /** YYYY-MM */
  start: string
  /** YYYY-MM, or null for the current job */
  end: string | null
  stack: string[]
  results: RecordResult[]
  about: string | null
  summary: string | null
  team: string | null
  reports_to: string | null
  scope: string | null
  projects: RecordProject[]
  current: boolean
  months: number
  duration: string
}

export type RecordEducation = {
  id: string
  degree: string
  school: string
  location: string
  start: string
  end: string
  focus: string | null
}

export type RecordCertification = {
  id: string
  name: string
  issuer: string
  year: number
  expires: number | null
  credential_id: string | null
  verify_url: string | null
}

export type CareerRecord = {
  generated_at: string
  profile: {
    name: string
    headline: string
    tagline: string
    city: string
    email: string
    linkedin: string
    github: string | null
    website: string | null
    languages: string[]
    summary: string
  }
  /** Newest first. */
  jobs: RecordJob[]
  education: RecordEducation[]
  certifications: RecordCertification[]
  skills: { label: string; items: string[] }[]
  totals: { months: number; duration: string; companies: number }
  /** Most used first. */
  tools: { name: string; months: number; job_ids: string[] }[]
}

export const record = data as unknown as CareerRecord

/** "5+" for 62 months, "5" for 60. */
export function yearsLabel(months: number): string {
  const years = Math.floor(months / 12)
  return `${years}${months % 12 ? '+' : ''}`
}

/** Compact duration for tight spots: "5 mo", "1.8 yrs", "3 yrs". */
export function shortDuration(months: number): string {
  if (months < 12) return `${months} mo`
  const years = Math.round((months / 12) * 10) / 10
  return `${years} yr${years === 1 ? '' : 's'}`
}
