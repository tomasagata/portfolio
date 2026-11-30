// Career record shown on /experience. Text in [brackets] is a placeholder.

export type Job = {
  company: string
  role: string
  dates: string
  length: string
  /** Bar width on the Years card, relative to the longest stint. */
  bar: string
  current?: boolean
  summary: string
  whatIDid: string
  results: string[]
  stack: string[]
}

const job = (company: string, dates: string, bar: string, current = false): Job => ({
  company,
  role: '[Role title]',
  dates,
  length: '[n] yrs',
  bar,
  current,
  summary: '[What the company does and who it serves, in one or two lines]',
  whatIDid:
    '[Two or three sentences: the team you were on, the problem you owned and how you approached it.]',
  results: ['[Outcome with a number]', '[Outcome with a number]', '[Outcome with a number]'],
  stack: ['[stack]', '[stack]', '[stack]', '[stack]'],
})

/** Newest first. */
export const jobs: Job[] = [
  job('[Current company]', '[start] – now', '45%', true),
  job('[Company]', '[start] – [end]', '70%'),
  job('[Company]', '[start] – [end]', '35%'),
  job('[Company]', '[start] – [end]', '25%'),
]

export const totals = { years: '[n]', companies: '[n]' }

export const current = {
  company: '[Company]',
  role: '[Role title]',
  oneLiner: '[What the company does, in one line]',
  since: 'Since [month year]',
  tenure: '[n] yrs',
  about: '[What the company does, who uses it and why it matters, in two lines]',
  facts: [
    { k: 'TEAM', v: '[Team name, size]' },
    { k: 'REPORTS TO', v: '[Title]' },
    { k: 'WHERE', v: '[Remote · City]' },
    { k: 'SCOPE', v: '[What you own end to end]' },
  ],
  now: [
    {
      title: '[Project or initiative]',
      body: '[What it is and why it matters, in one line]',
      status: '[In progress]',
    },
    {
      title: '[Project or initiative]',
      body: '[What it is and why it matters, in one line]',
      status: '[Shipped]',
    },
    {
      title: '[Project or initiative]',
      body: '[What it is and why it matters, in one line]',
      status: '[Planning]',
    },
  ],
  tools: [
    { mark: 'Go', name: 'Go' },
    { mark: 'K8s', name: 'Kubernetes' },
    { mark: 'Pg', name: 'PostgreSQL' },
    { mark: 'Py', name: 'Python' },
    { mark: '[ ]', name: '[Tool]' },
  ],
}

export type Degree = { name: string; school: string; years: string; focus: string }
export type Cert = { name: string; issuer: string; year: string; expires: string; id: string; verifyUrl: string }

export const degrees: Degree[] = [
  { name: '[Degree]', school: '[University]', years: '[start] – [end]', focus: '[Focus area, thesis or honours]' },
  { name: '[Degree]', school: '[University]', years: '[start] – [end]', focus: '[Focus area, thesis or honours]' },
]

const cert = (): Cert => ({
  name: '[Certification]',
  issuer: '[Issuer]',
  year: '[year]',
  expires: '[valid until year]',
  id: '[credential-id]',
  verifyUrl: '#',
})

export const certs: Cert[] = [cert(), cert(), cert()]

export type Tool = {
  mark: string
  name: string
  years: string
  /** One entry per job, same order as `jobs`. */
  usedAt: boolean[]
}

export type Area = { name: string; role: string; tools: Tool[] }

const tool = (mark: string, name: string, usedAt: number[]): Tool => ({
  mark,
  name,
  years: '[n] yrs',
  usedAt: usedAt.map(Boolean),
})

export const areas: Area[] = [
  {
    name: 'Backend',
    role: '[Backend Engineer]',
    tools: [
      tool('Go', 'Go', [1, 1, 0, 0]),
      tool('Py', 'Python', [1, 1, 1, 1]),
      tool('Pg', 'PostgreSQL', [1, 0, 1, 1]),
      tool('[ ]', '[Tool]', [0, 1, 1, 0]),
    ],
  },
  {
    name: 'AI',
    role: '[AI Engineer]',
    tools: [
      tool('Py', 'Python', [1, 1, 0, 0]),
      tool('[ ]', '[Tool]', [1, 0, 0, 0]),
      tool('[ ]', '[Tool]', [1, 1, 0, 0]),
      tool('[ ]', '[Tool]', [0, 1, 0, 0]),
    ],
  },
  {
    name: 'Platform & Infra',
    role: '[Platform / Infra]',
    tools: [
      tool('K8s', 'Kubernetes', [1, 1, 1, 0]),
      tool('Dk', 'Docker', [1, 1, 1, 1]),
      tool('Tf', 'Terraform', [1, 0, 1, 0]),
      tool('[ ]', '[Tool]', [0, 0, 1, 1]),
    ],
  },
]

/** The strip of eight on the Roles & stack card. */
export const topTools = [
  { mark: 'K8s', name: 'Kubernetes' },
  { mark: 'Go', name: 'Go' },
  { mark: 'Py', name: 'Python' },
  { mark: 'Dk', name: 'Docker' },
  { mark: 'Tf', name: 'Terraform' },
  { mark: 'Pg', name: 'PostgreSQL' },
  { mark: '[ ]', name: '[Tool]' },
  { mark: '[ ]', name: '[Tool]' },
]
