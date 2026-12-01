import type { FitStatus } from '../content/fit.ts'

const variants: Record<FitStatus, string> = {
  matched: 'badge-green',
  adjacent: 'badge-amber',
  gap: 'badge-gray',
}

/** MATCHED / ADJACENT / GAP pill, optionally prefixed with a count. */
export function StatusBadge({ status, count }: { status: FitStatus; count?: string }) {
  return (
    <span className={`badge ${variants[status]}`}>
      {count ? `${count} ` : ''}
      {status.toUpperCase()}
    </span>
  )
}
