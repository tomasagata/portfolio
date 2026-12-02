// Loading Cloudflare Turnstile's script, for the Turnstile component.
// https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/

/** Cloudflare's always-pass test sitekey, used when VITE_TURNSTILE_SITE_KEY isn't set. */
const TEST_SITE_KEY = '1x00000000000000000000AA'
export const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || TEST_SITE_KEY
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

export type RenderOptions = {
  sitekey: string
  action: string
  appearance: 'always' | 'execute' | 'interaction-only'
  theme: 'auto' | 'light' | 'dark'
  'refresh-expired': 'auto' | 'manual' | 'never'
  callback: (token: string) => void
  'expired-callback': () => void
  'error-callback': () => void
  'before-interactive-callback': () => void
  'after-interactive-callback': () => void
}

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: RenderOptions) => string
      reset: (widgetId: string) => void
      remove: (widgetId: string) => void
    }
  }
}

/** The human check failed or couldn't run, with a message that can be shown as is. */
export class TurnstileError extends Error {}

export const BLOCKED =
  "Couldn't load the human check. If you use a content blocker, allow challenges.cloudflare.com and try again."
export const FAILED = "Couldn't verify you're human. Refresh the page and try again."

let scriptPromise: Promise<void> | undefined

/** Load the script once for the whole page; a failed load can be retried by the next caller. */
export function loadTurnstile(): Promise<void> {
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = SCRIPT_URL
    script.async = true
    script.onload = () => resolve()
    script.onerror = () => {
      scriptPromise = undefined
      script.remove()
      reject(new TurnstileError(BLOCKED))
    }
    document.head.append(script)
  })
  return scriptPromise
}
