import { Link } from 'react-router'
import { site } from '../site.ts'
import './Logo.css'

/** The "ta_" mark: a dark tile with "ta" and an orange underscore cursor. */
export function Logo({
  size = 32,
  label,
  blink = false,
}: {
  size?: number
  label?: string
  /** Blink the underscore cursor, like a terminal prompt. */
  blink?: boolean
}) {
  return (
    <svg
      className={blink ? 'logo logo-blink' : 'logo'}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      <rect x="1" y="1" width="62" height="62" rx="14" fill="#1A1918" stroke="#34312D" strokeWidth="2" />
      <text
        x="11"
        y="40"
        fontFamily="'JetBrains Mono', ui-monospace, monospace"
        fontSize="24"
        fontWeight="600"
        fill="#F5F3EF"
      >
        ta
      </text>
      <rect className="logo-cursor" x="42" y="37" width="11" height="4" rx="1" fill="#F6821F" />
    </svg>
  )
}

/** Logo plus the "tomas.agata" wordmark, linking home. */
export function Brand({
  size = 32,
  className = '',
  blink = false,
  onClick,
}: {
  size?: number
  className?: string
  blink?: boolean
  onClick?: () => void
}) {
  return (
    <Link className={`brand ${className}`} to="/" onClick={onClick}>
      <Logo size={size} blink={blink} />
      <span className="brand-name">{site.wordmark}</span>
    </Link>
  )
}
