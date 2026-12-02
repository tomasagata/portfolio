// Client for the fit-check backend (backend/src/backend/api). The types mirror the backend's
// Pydantic models in backend/src/backend/fit/schemas.py and backend/src/backend/reports.py.

export type FitStatus = 'matched' | 'adjacent' | 'gap'

export type Evidence = { id: string; kind: string; text: string }

export type RequirementResult = {
  req: string
  priority: 'must' | 'nice'
  status: FitStatus
  detail: string
  evidence: Evidence[]
}

export type ResumeRole = {
  title: string
  company: string
  /** YYYY-MM */
  start: string
  /** YYYY-MM, or null for a current role */
  end: string | null
  /** "1 year 9 months", as of when the report was made */
  duration: string
  bullets: string[]
}

export type ResumeApp = { name: string; url: string; shows: string[] }

export type TailoredResume = {
  headline: string
  city: string
  summary: string
  relevant: ResumeRole[]
  earlier: ResumeRole[]
  skills: string[]
  skill_groups: { label: string; items: string[] }[]
  education: { degree: string; school: string; start: string; end: string }[]
  languages: string[]
  apps: ResumeApp[]
}

export type FitReport = {
  role: string
  company: string
  headline: string
  counts: Record<FitStatus, number>
  requirements: RequirementResult[]
  resume: TailoredResume
}

export type SavedReport = { slug: string; created_at: string; report: FitReport }

const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8000').replace(/\/$/, '')

/** A failed request, with a message that can be shown to the visitor as is. */
export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

/** Header the backend reads the Cloudflare Turnstile token from. */
export const TURNSTILE_HEADER = 'X-Turnstile-Token'

const fitMessages: Record<number, string> = {
  403: "Couldn't verify you're human. Refresh the page and try again.",
  404: 'This report is no longer available.',
  422: 'The job description should be between 50 and 20,000 characters.',
  429: 'Too many fit checks from your network in the last hour. Try again later.',
  503: 'The AI model is busy right now. Try again in a minute.',
}

/** Call the backend. `messages` gives the text shown for an error status the backend sent no
 *  message for. */
export async function request<T>(
  path: string,
  init?: RequestInit,
  messages: Record<number, string> = fitMessages,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, init)
  } catch {
    throw new ApiError("Couldn't reach the server. Check your connection and try again.", 0)
  }
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)
    // FastAPI sends {"detail": "..."}; validation errors send a list instead, so map those.
    const detail =
      body && typeof body === 'object' && 'detail' in body && typeof body.detail === 'string'
        ? body.detail
        : undefined
    throw new ApiError(
      detail ?? messages[response.status] ?? 'Something went wrong. Try again.',
      response.status,
    )
  }
  return (await response.json()) as T
}

/** Runs a fit check (about 30 seconds) and saves it under a new share slug. */
export function createFitReport(jobDescription: string, turnstileToken: string) {
  return request<{ slug: string; report: FitReport }>('/fit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', [TURNSTILE_HEADER]: turnstileToken },
    body: JSON.stringify({ job_description: jobDescription }),
  })
}

export function getReport(slug: string) {
  return request<SavedReport>(`/reports/${encodeURIComponent(slug)}`)
}
