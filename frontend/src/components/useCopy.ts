import { useEffect, useRef, useState } from 'react'

/** Copies text to the clipboard and reports `copied` for a short while after. */
export function useCopy(resetMs = 2000) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return // No clipboard access (insecure context or denied): leave the label as is.
    }
    setCopied(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), resetMs)
  }

  return { copied, copy }
}

/** Absolute URL for a site path, for copying to the clipboard. */
export const absoluteUrl = (path: string) => new URL(path, window.location.origin).href
