// Fit check, fit report and share-link copy. Text in [brackets] is a placeholder.

import type { FitStatus, ResumeRole, SavedReport } from '../fit/api.ts'

export type { FitStatus }

/** Display order for status badges. (Saved reports come back from Postgres JSONB, which
 * doesn't keep object key order, so never rely on the order of `counts`.) */
export const fitStatuses: FitStatus[] = ['matched', 'adjacent', 'gap']

/** The role a visitor checked their fit against, kept for the browser session. */
export type ActiveRole = {
  role: string
  company: string
  slug: string
  matched: number
  total: number
}

/** Share links live at /r/<slug>; this one is prerendered with the sample report. */
export const sampleShareSlug = 'sample'
export const sharePath = (slug: string = sampleShareSlug) => `/r/${slug}`

export const fitProfiles = ['[Backend]', '[Infra]', '[AI Engineer]']

export const fitSteps = [
  {
    n: '01',
    title: 'Fit report',
    body: 'Each requirement marked matched, adjacent or a gap, with evidence.',
  },
  {
    n: '02',
    title: 'Resume for this role',
    body: 'The relevant experience for this role, taken from my full record.',
  },
  { n: '03', title: 'A link to forward', body: 'Send it to the hiring manager. No back and forth.' },
]

/** The three-row teaser on the home page. */
export const fitPreview: { req: string; status: FitStatus }[] = [
  { req: '[Requirement from your job post]', status: 'matched' },
  { req: '[Requirement from your job post]', status: 'adjacent' },
  { req: '[Requirement from your job post]', status: 'gap' },
]

const sampleRole = (title = '[Role title]', company = '[Company]'): ResumeRole => ({
  title,
  company,
  start: '[start]',
  end: '[end]',
  duration: '[X years, Y months]',
  bullets: [
    '[Bullet selected for this role, ideally with a number]',
    '[Bullet selected for this role]',
    '[Bullet selected for this role]',
  ],
})

/**
 * What the fit report and share pages show before a real report exists: the "sample" slug,
 * the profile chips on /fit, and prerendered HTML. Same shape as a report from the API.
 */
export const sampleReport: SavedReport = {
  slug: sampleShareSlug,
  created_at: '[date]',
  report: {
    role: '[Role title]',
    company: '[Company]',
    headline: '3 of 5 requirements backed by evidence',
    counts: { matched: 3, adjacent: 1, gap: 1 },
    requirements: [
      {
        status: 'matched',
        priority: 'must',
        req: '[Requirement, e.g. 5+ years Python services]',
        detail: '[Role] at [Company]: [evidence bullet from your record]',
        evidence: [],
      },
      {
        status: 'matched',
        priority: 'must',
        req: '[Requirement, e.g. Kubernetes in production]',
        detail: '[Role] at [Company]: [evidence bullet from your record]',
        evidence: [],
      },
      {
        status: 'matched',
        priority: 'must',
        req: '[Requirement, e.g. Led a team]',
        detail: '[Role] at [Company]: [evidence bullet from your record]',
        evidence: [],
      },
      {
        status: 'adjacent',
        priority: 'must',
        req: '[Requirement, e.g. Go services]',
        detail: 'Adjacent: [related skill and where it was used]',
        evidence: [],
      },
      {
        status: 'gap',
        priority: 'nice',
        req: '[Requirement, e.g. Fintech domain]',
        detail: 'Not in the record.',
        evidence: [],
      },
    ],
    resume: {
      headline: '[Headline matched to this role]',
      city: '[City]',
      summary: '[Three lines written for this role, built only from facts in your record.]',
      relevant: [sampleRole(), sampleRole(), sampleRole()],
      earlier: [sampleRole(), sampleRole()],
      skills: Array.from({ length: 8 }, () => '[skill]'),
      skill_groups: [
        { label: 'Languages', items: ['[skill]', '[skill]', '[skill]'] },
        { label: 'Infrastructure', items: ['[skill]', '[skill]', '[skill]'] },
        { label: 'Data and AI', items: ['[skill]', '[skill]', '[skill]'] },
      ],
      education: [{ degree: '[Degree]', school: '[School]', start: '[YYYY]', end: '[YYYY]' }],
      languages: ['[Language (level)]'],
      apps: [
        { name: '[App name]', url: '#', shows: ['[skill]', '[skill]'] },
        { name: '[App name]', url: '#', shows: ['[skill]', '[skill]'] },
      ],
    },
  },
}

/** The active role for a report, as stored for the session. */
export function activeRoleFor({ slug, report }: SavedReport): ActiveRole {
  return {
    role: report.role,
    company: report.company,
    slug,
    matched: report.counts.matched,
    total: report.requirements.length,
  }
}
