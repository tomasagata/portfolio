import { useEffect } from 'react'

const ON = '/favicon.svg'
const OFF = '/favicon-off.svg'
const HALF_CYCLE_MS = 550 // a 1.1s blink, cursor visible half the time

/**
 * Blinks the underscore cursor in the tab icon. Browsers don't animate SVG
 * favicons reliably, so this swaps between two files instead. It stops while
 * the tab is hidden and never starts for people who prefer reduced motion.
 */
export function useBlinkingFavicon() {
  useEffect(() => {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Warm the cache so the first swap doesn't flash an empty icon.
    new Image().src = OFF

    let on = true
    let timer: number | undefined

    const tick = () => {
      on = !on
      link.href = on ? ON : OFF
    }
    const start = () => {
      if (timer === undefined) timer = window.setInterval(tick, HALF_CYCLE_MS)
    }
    const stop = () => {
      window.clearInterval(timer)
      timer = undefined
      on = true
      link.href = ON
    }
    const onVisibility = () => (document.hidden ? stop() : start())

    if (!document.hidden) start()
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      stop()
    }
  }, [])
}
