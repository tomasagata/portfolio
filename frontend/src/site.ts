// Single place to edit the site's identity, navigation and footer links.
// Name, contact details, tagline and intro come from the career record (backend/data/record/);
// page copy lives in src/content/.

import { record, yearsLabel } from './content/record.ts'

const { profile } = record
const latest = record.jobs.find((j) => j.current) ?? record.jobs[0]
const article = /^[aeiou]/i.test(profile.headline) ? 'an' : 'a'

export const site = {
  name: profile.name,
  wordmark: 'tomas.agata',
  tagline: profile.tagline,
  intro:
    `I'm ${article} ${profile.headline.toLowerCase()} with ${yearsLabel(record.totals.months)} years of ` +
    `professional experience, ${latest.current ? 'currently' : 'most recently'} ${latest.role} at ` +
    `${latest.company}. I like owning work end to end, from the data model to the deploy. ` +
    `Based in ${profile.city}.`,
  description: `Portfolio of ${profile.name}: experience, achievements and live projects.`,
  url: 'https://tomasagata.dev',
  email: profile.email,
  appsUrl: 'https://apps.tomasagata.dev',
  appsLabel: 'Live apps',
  githubUrl: `https://${profile.github ?? 'github.com/tomasagata'}`,
  linkedinUrl: `https://www.${profile.linkedin.replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/?$/, '/')}`,
  /** Rendered from the record at build time (cv/cv.typ). */
  cvUrl: '/cv.pdf',
  replyTime: 'I usually reply within one business day.',
}

export type NavItem = { label: string; to: string }

// The "Check my fit" button and the external Live apps link sit around these.
export const navLinks: NavItem[] = [
  { label: 'Experience', to: '/experience' },
  { label: 'Contact', to: '/contact' },
]

export type FooterLink = { label: string; href: string; external?: boolean }
export type FooterGroup = { title: string; links: FooterLink[] }

const pages: FooterLink[] = [
  { label: 'Home', href: '/' },
  { label: 'Check my fit', href: '/fit' },
  { label: 'Experience', href: '/experience' },
  { label: 'Contact', href: '/contact' },
]

const elsewhere: FooterLink[] = [
  { label: site.appsLabel, href: site.appsUrl, external: true },
  { label: 'CV (PDF)', href: site.cvUrl, external: true },
  { label: 'GitHub', href: site.githubUrl, external: true },
  { label: 'LinkedIn', href: site.linkedinUrl, external: true },
]

export const footerGroups: FooterGroup[] = [
  { title: 'Pages', links: pages },
  {
    title: 'Experience',
    links: [
      { label: 'Years & companies', href: '/experience#years' },
      { label: 'Current role', href: '/experience#current' },
      { label: 'Degrees & certifications', href: '/experience#credentials' },
      { label: 'Roles & stack', href: '/experience#stack' },
    ],
  },
  { title: 'Elsewhere', links: elsewhere },
]

/** One-row link list for the compact footer. */
export const footerInlineLinks: FooterLink[] = [...pages, ...elsewhere]
