// Single place to edit the site's identity, navigation and footer links.

export const site = {
  name: 'Tomas Agata',
  initials: 'TA',
  tagline: 'Engineer. Builder. Shipping things that work.',
  description: 'Portfolio of Tomas Agata: experience, achievements and live projects.',
  url: 'https://tomasagata.dev',
  appsUrl: 'https://apps.tomasagata.dev',
  appsLabel: 'Live apps',
}

export type NavItem = { label: string; to: string }

// Links starting with "/#" scroll to a section on the home page.
export const navLinks: NavItem[] = [
  { label: 'About', to: '/#about' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Achievements', to: '/#achievements' },
  { label: 'Contact', to: '/#contact' },
]

export type FooterLink = { label: string; href: string; external?: boolean }
export type FooterGroup = { title: string; links: FooterLink[] }

export const footerGroups: FooterGroup[] = [
  {
    title: 'Portfolio',
    links: [
      { label: 'About', href: '/#about' },
      { label: 'Experience', href: '/#experience' },
      { label: 'Achievements', href: '/#achievements' },
    ],
  },
  {
    title: 'Projects',
    links: [{ label: 'Live apps', href: site.appsUrl, external: true }],
  },
  {
    title: 'Connect',
    // TODO: replace these placeholders with your real profiles.
    links: [
      { label: 'GitHub', href: 'https://github.com/', external: true },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/', external: true },
      { label: 'Contact', href: '/#contact' },
    ],
  },
]
