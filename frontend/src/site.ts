// Single place to edit the site's identity, navigation and footer links.
// Page copy lives in src/content/.

export const site = {
  name: 'Tomas Agata',
  wordmark: 'tomas.agata',
  tagline: 'Engineer. Builder. Shipping things that work.',
  intro:
    "I'm a software engineer with 5+ years of professional experience, currently Lead Software " +
    'Engineer at the University of Amsterdam. I like owning work end to end, from the data model ' +
    'to the deploy. Based in Buenos Aires, Argentina.',
  description: 'Portfolio of Tomas Agata: experience, achievements and live projects.',
  url: 'https://tomasagata.dev',
  email: 'tomas@tomasagata.dev',
  appsUrl: 'https://apps.tomasagata.dev',
  appsLabel: 'Live apps',
  githubUrl: 'https://github.com/tomasagata',
  linkedinUrl: 'https://www.linkedin.com/in/tomasagata/',
  /** public/cv.pdf, replaced by hand when the CV changes. */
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
