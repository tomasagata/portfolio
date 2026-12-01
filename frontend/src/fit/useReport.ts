import { useEffect, useState } from 'react'
import { sampleReport } from '../content/fit.ts'
import { ApiError, getReport, type SavedReport } from './api.ts'

/*
 * Saved reports by slug. Saved reports never change, so once loaded they're kept for the rest
 * of the visit. The sample is always here, so prerendered pages render it without a request.
 */
const cache = new Map<string, SavedReport>([[sampleReport.slug, sampleReport]])

/** Keep a report that was just created, so its page shows it without loading it again. */
export function rememberReport(saved: SavedReport) {
  cache.set(saved.slug, saved)
}

export type ReportState =
  | { status: 'loading' }
  | { status: 'ready'; saved: SavedReport }
  | { status: 'error'; error: ApiError }

export function useReport(slug: string): ReportState {
  const [loaded, setLoaded] = useState<{ slug: string; state: ReportState } | null>(null)

  useEffect(() => {
    if (cache.has(slug)) return
    let current = true
    getReport(slug).then(
      (saved) => {
        cache.set(slug, saved)
        if (current) setLoaded({ slug, state: { status: 'ready', saved } })
      },
      (error: unknown) => {
        const apiError =
          error instanceof ApiError ? error : new ApiError('Something went wrong. Try again.', 0)
        if (current) setLoaded({ slug, state: { status: 'error', error: apiError } })
      },
    )
    return () => {
      current = false
    }
  }, [slug])

  const cached = cache.get(slug)
  if (cached) return { status: 'ready', saved: cached }
  if (loaded?.slug === slug) return loaded.state
  return { status: 'loading' }
}
