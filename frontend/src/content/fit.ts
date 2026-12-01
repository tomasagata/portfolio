// Fit check, fit report and share-link copy. Text in [brackets] is a placeholder.

export type ActiveRole = { role: string; company: string }
export type FitStatus = 'matched' | 'adjacent' | 'gap'

/** What a submitted job description resolves to until a real analysis exists. */
export const sampleRole: ActiveRole = { role: '[Role title]', company: '[Company]' }

/** Share links live at /r/<slug>; this one is prerendered with the sample data. */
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

export type Requirement = {
  status: FitStatus
  req: string
  detail: string
  link?: { label: string; href: string }
}

const requirements: Requirement[] = [
  {
    status: 'matched',
    req: '[Requirement, e.g. 5+ years Python services]',
    detail: '[Role] at [Company]: [evidence bullet from your record]',
    link: { label: 'Evidence', href: '#apps' },
  },
  {
    status: 'matched',
    req: '[Requirement, e.g. Kubernetes in production]',
    detail: '[Role] at [Company]: [evidence bullet from your record]',
    link: { label: 'See app ↗', href: '#apps' },
  },
  {
    status: 'matched',
    req: '[Requirement, e.g. Led a team]',
    detail: '[Role] at [Company]: [evidence bullet from your record]',
    link: { label: 'Evidence', href: '#apps' },
  },
  {
    status: 'adjacent',
    req: '[Requirement, e.g. Go services]',
    detail: 'Adjacent: [related skill and where it was used]',
  },
  {
    status: 'gap',
    req: '[Requirement, e.g. Fintech domain]',
    detail: 'Gap: not in the record. [Optional note you wrote in advance]',
  },
]

export const fitReport = {
headline: '[x] of [y] requirements backed by evidence',
  matchedShort: '[x]/[y] matched',
  counts: { matched: '[n]', adjacent: '[n]', gap: '[n]' } satisfies Record<FitStatus, string>,
  requirements,
  resumeMeta: '[2] pages · [4] roles · [12] skills',
}

export type RoleApp = { name: string; shows: string; tryUrl: string; builtUrl: string }

export const roleApps: RoleApp[] = [
  { name: '[App name]', shows: '[skill], [skill]', tryUrl: '#', builtUrl: '#' },
  { name: '[App name]', shows: '[skill], [skill]', tryUrl: '#', builtUrl: '#' },
]

export const otherAppsCount = '[n]'
