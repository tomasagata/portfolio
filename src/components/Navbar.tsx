import { useState } from 'react'
import { Link, NavLink } from 'react-router'
import { navLinks, site, type NavItem } from '../site.ts'
import './Navbar.css'

export function Monogram() {
  return (
    <span className="monogram" aria-hidden="true">
      {site.initials}
    </span>
  )
}

export function ArrowUpRight({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
        d="M6.25 3.75h6m0 0v6m0-6-8.5 8.5"
      />
    </svg>
  )
}

/** The highlighted call-to-action, styled after Raycast's "Download" button. */
export function AppsButton({ className = '' }: { className?: string }) {
  return (
    <a className={`cta ${className}`} href={site.appsUrl}>
      <span className="cta-live" aria-hidden="true" />
      <span>{site.appsLabel}</span>
      <ArrowUpRight className="cta-arrow" />
    </a>
  )
}

function NavItemLink({ item, onClick }: { item: NavItem; onClick: () => void }) {
  // Hash links point at sections, so they never get the "current page" style.
  if (item.to.includes('#')) {
    return (
      <Link className="nav-link" to={item.to} onClick={onClick}>
        {item.label}
      </Link>
    )
  }
  return (
    <NavLink className="nav-link" to={item.to} onClick={onClick}>
      {item.label}
    </NavLink>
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
          <Link className="nav-logo" to="/" onClick={close}>
            <Monogram />
            <span className="nav-logo-name">{site.name}</span>
          </Link>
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
          <div className="nav-links">
            {navLinks.map((item) => (
              <NavItemLink key={item.to} item={item} onClick={close} />
            ))}
          </div>
          <div className="nav-secondary">
            <AppsButton />
          </div>
        </div>
      </nav>
    </header>
  )
}

export default Navbar
