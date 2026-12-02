import type { CSSProperties } from 'react'
import type { Logo } from '../content/presentation.ts'

/**
 * A logo tile for a company or tool: the logo when there is one, `fallback` text otherwise.
 * Size and shape come from `className` (xp-logo / xp-mark and their size modifiers).
 */
export function Brand({ logo, fallback, className }: { logo: Logo | null; fallback: string; className: string }) {
  if (!logo) {
    return (
      <span className={className} aria-hidden="true">
        {fallback}
      </span>
    )
  }
  if ('src' in logo) {
    return (
      <span className={`${className} has-logo`} aria-hidden="true">
        <img src={logo.src} alt="" />
      </span>
    )
  }
  return (
    <span className={`${className} has-logo`} style={{ '--brand': `#${logo.hex}` } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d={logo.path} />
      </svg>
    </span>
  )
}
