import { useEffect, useImperativeHandle, useRef, type Ref } from 'react'
import { FAILED, loadTurnstile, SITE_KEY, TurnstileError } from './turnstileScript.ts'

// Cloudflare Turnstile, rendered explicitly so each form picks its own action and appearance.
// The token is single-use: the server confirms it with Cloudflare (backend/src/backend/api/turnstile.py).

export type TurnstileHandle = {
  /** The current token, waiting for one if the check is still running. A token is spent once
   *  taken, so the widget starts a new check for the next submission. Rejects with a
   *  TurnstileError when the check fails or the script can't load. */
  takeToken: () => Promise<string>
}

type Props = {
  /** Checked by the server, so a token from one form can't be used on another. */
  action: 'fit' | 'contact'
  /** 'always' shows the widget; 'interaction-only' shows it only if Cloudflare needs a click. */
  appearance: 'always' | 'interaction-only'
  /** Called with the token when the check passes, and with null when it's spent or expired. */
  onTokenChange?: (token: string | null) => void
  className?: string
  ref?: Ref<TurnstileHandle>
}

type Waiter = { resolve: (token: string) => void; reject: (error: Error) => void }

export function Turnstile({ action, appearance, onTokenChange, className, ref }: Props) {
  const container = useRef<HTMLDivElement>(null)
  // Widget state lives in refs: Turnstile calls back outside React, and none of it is rendered.
  const state = useRef({
    widgetId: null as string | null,
    token: null as string | null,
    // Set when the script can't load or the check errors, so takeToken fails instead of waiting.
    failure: null as TurnstileError | null,
    waiters: [] as Waiter[],
  })
  const onChange = useRef(onTokenChange)
  useEffect(() => {
    onChange.current = onTokenChange
  })

  useEffect(() => {
    const s = state.current
    let cancelled = false

    const setToken = (token: string | null) => {
      s.token = token
      onChange.current?.(token)
    }
    const fail = (error: TurnstileError) => {
      s.failure = error
      setToken(null)
      for (const w of s.waiters.splice(0)) w.reject(error)
    }

    loadTurnstile().then(
      () => {
        if (cancelled || !container.current || !window.turnstile) return
        s.widgetId = window.turnstile.render(container.current, {
          sitekey: SITE_KEY,
          action,
          appearance,
          theme: 'auto',
          'refresh-expired': 'auto',
          callback: (token) => {
            s.failure = null
            const waiter = s.waiters.shift()
            if (!waiter) {
              setToken(token)
              return
            }
            // A submission is waiting: hand the token straight over and start a fresh check.
            waiter.resolve(token)
            if (s.widgetId) window.turnstile?.reset(s.widgetId)
          },
          'expired-callback': () => setToken(null),
          'error-callback': () => fail(new TurnstileError(FAILED)),
          // Marks the wrapper while Cloudflare shows an interactive check, so a hidden widget's
          // page can keep it out of the layout the rest of the time.
          'before-interactive-callback': () =>
            container.current?.toggleAttribute('data-interactive', true),
          'after-interactive-callback': () =>
            container.current?.toggleAttribute('data-interactive', false),
        })
      },
      (error: TurnstileError) => {
        if (!cancelled) fail(error)
      },
    )

    return () => {
      cancelled = true
      if (s.widgetId) window.turnstile?.remove(s.widgetId)
      s.widgetId = null
      s.token = null
    }
  }, [action, appearance])

  useImperativeHandle(ref, () => ({
    takeToken: () => {
      const s = state.current
      const token = s.token
      if (token) {
        s.token = null
        onChange.current?.(null)
        if (s.widgetId) window.turnstile?.reset(s.widgetId)
        return Promise.resolve(token)
      }
      if (s.failure) {
        const error = s.failure
        // A widget that errored can run a new check for the next try. A script that didn't
        // load can't, so that failure stays until the page is reloaded.
        if (s.widgetId) {
          s.failure = null
          window.turnstile?.reset(s.widgetId)
        }
        return Promise.reject(error)
      }
      return new Promise<string>((resolve, reject) => s.waiters.push({ resolve, reject }))
    },
  }))

  return <div className={className} ref={container} />
}
