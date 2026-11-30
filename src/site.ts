// Single place to edit the site's identity, navigation and footer links.
// Page copy lives in src/content/. Text in [brackets] is a placeholder to fill in.

export const site = {
  name: 'Tomas Agata',
  wordmark: 'tomas.agata',
  tagline: 'Engineer. Builder. Shipping things that work.',
  intro:
    "I'm a [backend / infra / AI] engineer with [N] years shipping production systems, most recently at [Company]. I like owning work end to end, from the data model to the deploy. Based in [City].",
  description: 'Portfolio of Tomas Agata: experience, achievements and live projects.',
  url: 'https://tomasagata.dev',
  email: 'tomas@tomasagata.dev',
  appsUrl: 'https://apps.tomasagata.dev',
  appsLabel: 'Live apps',
  githubUrl: 'https://github.com/tomasagata',
  linkedinUrl: 'https://www.linkedin.com/in/tomasagata/',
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
