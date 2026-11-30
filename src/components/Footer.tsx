import { Link } from 'react-router'
import { footerGroups, site, type FooterLink } from '../site.ts'
import { ArrowUpRight } from './icons.tsx'
import { Logo } from './Logo.tsx'
import { AppsButton } from './Navbar.tsx'
import './Footer.css'

const year = new Date().getFullYear()

function FooterItem({ link }: { link: FooterLink }) {
  if (link.external) {
    return (
      <a className="footer-link" href={link.href} target="_blank" rel="noreferrer">
        {link.label}
        <ArrowUpRight className="footer-external" />
      </a>
    )
  }
  return (
    <Link className="footer-link" to={link.href}>
      {link.label}
    </Link>
  )
}

function Footer() {
  const appsHost = new URL(site.appsUrl).host

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-links">
          <div className="footer-brand">
            <Link className="nav-logo" to="/">
              <Logo />
              <span>{site.name}</span>
            </Link>
            <p>{site.tagline}</p>
            <AppsButton />
          </div>

          {footerGroups.map((group) => (
            <div className="footer-group" key={group.title}>
              <div className="footer-group-head">{group.title}</div>
              <div className="footer-group-content">
                {group.links.map((link) => (
                  <FooterItem key={link.label} link={link} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          {/* The year is baked in at build time, so it can differ from the browser's after New Year. */}
          <span suppressHydrationWarning>
            © {year} {site.name}
          </span>
          <a className="footer-link" href={site.appsUrl}>
            {appsHost}
            <ArrowUpRight className="footer-external" />
          </a>
        </div>
      </div>
    </footer>
  )
}

export default Footer
