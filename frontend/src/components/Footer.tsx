import { Link, NavLink } from 'react-router'
import { sharePath } from '../content/fit.ts'
import { useActiveRole } from '../fit/activeRole.ts'
import { footerGroups, footerInlineLinks, site, type FooterLink } from '../site.ts'
import { ArrowRight, ArrowUpRight } from './icons.tsx'
import { Brand } from './Logo.tsx'
import { absoluteUrl, useCopy } from './useCopy.ts'
import './Footer.css'

export type FooterVariant = 'full' | 'compact' | 'minimal'

const year = new Date().getFullYear()

// The year is baked in at build time, so it can differ from the browser's after New Year.
const Copyright = () => (
  <span suppressHydrationWarning>
    © {year} {site.name}
  </span>
)

function FooterItem({ link }: { link: FooterLink }) {
  if (link.external) {
    return (
      <a className="footer-link" href={link.href} target="_blank" rel="noopener">
        {link.label}
        <ArrowUpRight className="footer-external" size={12} />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  }
  // Section links ("/experience#years") all point at one page, so none of them is "current".
  if (link.href.includes('#')) {
    return (
      <Link className="footer-link" to={link.href}>
        {link.label}
      </Link>
    )
  }
  return (
    <NavLink className="footer-link" to={link.href}>
      {link.label}
    </NavLink>
  )
}

function AppsHostLink() {
  return (
    <a className="footer-link" href={site.appsUrl} target="_blank" rel="noopener">
      {new URL(site.appsUrl).host}
      <ArrowUpRight className="footer-external" size={12} />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  )
}

/** "Check my fit" by default; once a role is active, the share link for its resume. */
function FooterCta() {
  const { activeRole } = useActiveRole()
  const { copied, copy } = useCopy()

  if (activeRole) {
    return (
      <div className="footer-cta">
        <button type="button" className="btn btn-primary" onClick={() => copy(absoluteUrl(sharePath(activeRole.slug)))}>
          {copied ? 'Link copied' : 'Copy share link'}
        </button>
        <span>
          Resume for {activeRole.role} at {activeRole.company}.
        </span>
      </div>
    )
  }

  return (
    <div className="footer-cta">
      <Link className="btn btn-primary" to="/fit">
        Check my fit
        <ArrowRight />
      </Link>
      <span>Paste a job description, get a resume with the relevant experience for the role.</span>
    </div>
  )
}

function Footer({ variant = 'full' }: { variant?: FooterVariant }) {
  if (variant === 'minimal') {
    return (
      <footer className="footer footer-minimal">
        <Copyright />
      </footer>
    )
  }

  if (variant === 'compact') {
    return (
      <footer className="footer footer-compact">
        <div className="container footer-compact-inner">
          <div className="footer-compact-row">
            <Brand size={28} />
            <div className="footer-inline-links">
              {footerInlineLinks.map((link) => (
                <FooterItem key={link.label} link={link} />
              ))}
            </div>
          </div>
          <div className="footer-bottom">
            <Copyright />
            <AppsHostLink />
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="footer footer-full">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand />
            <p>{site.tagline}</p>
            <FooterCta />
          </div>

          <div className="footer-groups">
            {footerGroups.map((group) => (
              <div className="footer-group" key={group.title}>
                <div className="footer-group-head">{group.title}</div>
                {group.links.map((link) => (
                  <FooterItem key={link.label} link={link} />
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <Copyright />
          <AppsHostLink />
        </div>
      </div>
    </footer>
  )
}

export default Footer
