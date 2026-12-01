// The tailored resume behind a share link (/r/<slug>). Text in [brackets] is a placeholder.

const bullets = [
  '[Bullet selected for this role, ideally with a number]',
  '[Bullet selected for this role]',
  '[Bullet selected for this role]',
]

export const resume = {
  prepared: '[date]',
  fileName: 'Tomas-Agata_[Company]_[Role].pdf',
  headline: '[Headline matched to this role]',
  city: '[City]',
  contactEmail: '[you]@tomasagata.dev',
  linkedin: 'linkedin.com/in/[handle]',
  github: 'github.com/[handle]',
  summary: '[Three lines written for this role, built only from facts in your record.]',
  summaryLong:
    '[Three lines written for this role, built only from facts in your record. States years of experience, the main area of focus, and the one or two strengths the job description asks for most.]',
  /** The second bullet of each role links to a live app. */
  relevant: [1, 2, 3].map(() => ({
    title: '[Role title]',
    company: '[Company]',
    dates: '[start] – [end]',
    pdfDates: '[Mon YYYY] – [Mon YYYY]',
    bullets,
    appUrl: '#',
    appLabel: 'apps.tomasagata.dev/[app]',
  })),
  earlier: [
    { title: '[Role title]', company: '[Company]', length: '[X years, Y months]', years: '[YYYY] – [YYYY]' },
    { title: '[Role title]', company: '[Company]', length: '[X years, Y months]', years: '[YYYY] – [YYYY]' },
  ],
  skills: Array.from({ length: 8 }, () => '[skill]'),
  skillGroups: [
    { label: 'Languages', items: '[skill], [skill], [skill]' },
    { label: 'Infrastructure', items: '[skill], [skill], [skill]' },
    { label: 'Data and AI', items: '[skill], [skill], [skill]' },
  ],
  certification: { name: '[Relevant certification]', year: '[YYYY]' },
  education: { degree: '[Degree]', school: '[School]', year: '[YYYY]' },
  apps: [
    { name: '[App name]', blurb: '[what it does, one line]', url: '#', label: 'apps.tomasagata.dev/[app]' },
    { name: '[App name]', blurb: '[what it does, one line]', url: '#', label: 'apps.tomasagata.dev/[app]' },
  ],
}
