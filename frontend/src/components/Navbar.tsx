import { useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router'
import { useActiveRole } from '../fit/activeRole.ts'
import { navLinks, site } from '../site.ts'
import { ArrowUpRight, Target } from './icons.tsx'
import { Brand } from './Logo.tsx'
import './Navbar.css'

/**
 * The "Check my fit" call to action. It has three states:
 * - with an active role: "Your fit report", showing the role, and outlined
 *   as the current page on the report itself
 * - on the fit pages without one: outlined and marked as the current page
 * - otherwise: a filled orange pill with a notification dot
 */
function FitButton({ onClick }: { onClick: () => void }) {
  const { pathname } = useLocation()
  const { activeRole } = useActiveRole()

  if (activeRole) {
    const current = pathname === '/fit/report'
    return (
      <Link
        className={`fit-cta has-role${current ? ' is-current' : ''}`}
        to="/fit/report"
        aria-current={current ? 'page' : undefined}
        onClick={onClick}
      >
        <Target />
        Your fit report
        <span className="fit-cta-role">{activeRole.role}</span>
      </Link>
    )
  }

  if (pathname.startsWith('/fit')) {
    return (
      <Link className="fit-cta is-current" to="/fit" aria-current="page" onClick={onClick}>
        <Target />
        Check my fit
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
          <Brand blink onClick={close} />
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
