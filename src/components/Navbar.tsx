import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useActiveRole } from '../fit/activeRole.ts'
import { navLinks, site } from '../site.ts'
import { ArrowUpRight, Target } from './icons.tsx'
import { Brand } from './Logo.tsx'
import './Navbar.css'

/** The old highlighted Live apps button. Still used by the footer and home until they move over. */
export function AppsButton({ className = '' }: { className?: string }) {
  return (
    <a className={`cta ${className}`} href={site.appsUrl}>
      <span className="cta-live" aria-hidden="true" />
      <span>{site.appsLabel}</span>
      <ArrowUpRight className="cta-arrow" />
    </a>
  )
}

/**
 * The "Check my fit" call to action. It has three states:
 * - on the fit pages: outlined and marked as the current page
 * - with an active role elsewhere: "Your fit report", showing the role
 * - otherwise: a filled orange pill with a notification dot
 */
function FitButton({ onClick }: { onClick: () => void }) {
  const { pathname } = useLocation()
  const { activeRole } = useActiveRole()

  if (pathname.startsWith('/fit')) {
    return (
      <Link className="fit-cta is-current" to="/fit" aria-current="page" onClick={onClick}>
        <Target />
        Check my fit
      </Link>
    )
  }

  if (activeRole) {
    return (
      <Link className="fit-cta has-role" to="/fit/report" onClick={onClick}>
        <Target />
        Your fit report
        <span className="fit-cta-role">{activeRole.role}</span>
      </Link>
    )
  }

  return (
    <Link className="fit-cta" to="/fit" onClick={onClick}>
      <Target />
      Check my fit
      <span className="fit-cta-dot" aria-hidden="true" />
    </Link>
  )
}

function Navbar() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header
      className={`nav-container${open ? ' is-open' : ''}`}
      onKeyDown={(e) => e.key === 'Escape' && close()}
    >
      <nav className="navbar" aria-label="Main">
        <div className="nav-brand">
          <Brand onClick={close} />
          <button
            type="button"
            className="nav-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="nav-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span className="nav-toggle-line" />
            <span className="nav-toggle-line" />
            <span className="nav-toggle-line" />
          </button>
        </div>

        <div className="nav-menu" id="nav-menu">
          <FitButton onClick={close} />
          {navLinks.map((item) => (
            <NavLink className="nav-link" key={item.to} to={item.to} onClick={close}>
              {item.label}
            </NavLink>
          ))}
          <a
            className="nav-link nav-external"
            href={site.appsUrl}
            target="_blank"
            rel="noopener"
            onClick={close}
          >
            {site.appsLabel}
            <ArrowUpRight size={13} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
