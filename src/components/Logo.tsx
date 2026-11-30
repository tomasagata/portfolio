import { Link } from 'react-router'
import { site } from '../site.ts'
import './Logo.css'

/** The "ta_" mark: a dark tile with "ta" and an orange underscore cursor. */
export function Logo({ size = 32, label }: { size?: number; label?: string }) {
  return (
    <svg
      className="logo"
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
      <rect x="42" y="37" width="11" height="4" rx="1" fill="#F6821F" />
    </svg>
  )
}

/** Logo plus the "tomas.agata" wordmark, linking home. */
export function Brand({
  size = 32,
  className = '',
  onClick,
}: {
  size?: number
  className?: string
  onClick?: () => void
}) {
  return (
    <Link className={`brand ${className}`} to="/" onClick={onClick}>
      <Logo size={size} />
      <span className="brand-name">{site.wordmark}</span>
    </Link>
  )
}
