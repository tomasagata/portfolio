import { useMemo, useSyncExternalStore } from 'react'
import type { ActiveRole } from '../content/fit.ts'

/*
 * The role a visitor checked their fit against. Once it is set, the whole
 * site adapts: the nav links to the fit report, Contact attaches the report,
 * and the chat answers for that role. It lasts for the browser session.
 */

const KEY = 'fit:active-role'
const listeners = new Set<() => void>()

function read(): string | null {
  try {
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

function write(role: ActiveRole | null) {
  try {
    if (role) sessionStorage.setItem(KEY, JSON.stringify(role))
    else sessionStorage.removeItem(KEY)
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); the UI just won't remember.
  }
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  window.addEventListener('storage', notify)
  return () => {
    listeners.delete(notify)
    window.removeEventListener('storage', notify)
  }
}

function parse(raw: string | null): ActiveRole | null {
  if (!raw) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (
      value &&
      typeof value === 'object' &&
      'role' in value &&
      'company' in value &&
      'slug' in value &&
      'matched' in value &&
      'total' in value &&
      typeof value.role === 'string' &&
      typeof value.company === 'string' &&
      typeof value.slug === 'string' &&
      typeof value.matched === 'number' &&
      typeof value.total === 'number'
    ) {
      const { role, company, slug, matched, total } = value
      return { role, company, slug, matched, total }
    }
  } catch {
    // Fall through: a malformed or old-format entry counts as no role.
  }
  return null
}

const setActiveRole = (role: ActiveRole) => write(role)
const clearActiveRole = () => write(null)

/** The active role, or null. Prerendered HTML always renders the "no role" state. */
export function useActiveRole() {
  const raw = useSyncExternalStore(subscribe, read, () => null)
  const activeRole = useMemo(() => parse(raw), [raw])
  return { activeRole, setActiveRole, clearActiveRole }
}
