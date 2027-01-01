import type { ActiveTimer } from './cooking'
import { isRunning } from './timer'

/**
 * A server-side alert is what lets a timer wake the phone when the app is closed: the server
 * sends a push notification when it is due. This file decides which alerts must exist.
 */

export interface PendingAlert {
  key: string
  recipeId: string
  recipeTitle: string
  step: number
  /** When the timer ends, in ms since epoch. */
  fireAt: number
}

/** Timers closer than this to their end ring in the app itself, so no push is needed. */
const MIN_LEAD_MS = 1000

export const alertKey = (recipeId: string, step: number): string => `${recipeId}:${step}`

/**
 * Compares what the server already knows (`known`: key → end time) with the timers that are
 * running now, and says what to create, update or remove.
 */
export function diffAlerts(
  known: Record<string, number>,
  timers: ActiveTimer[],
  now: number,
): { schedule: PendingAlert[]; cancel: string[]; next: Record<string, number> } {
  const next: Record<string, number> = {}
  const schedule: PendingAlert[] = []
  for (const t of timers) {
    if (!isRunning(t.state) || t.state.endsAt === null || t.state.endsAt - now < MIN_LEAD_MS) continue
    const key = alertKey(t.recipeId, t.step)
    next[key] = t.state.endsAt
    if (known[key] !== t.state.endsAt) {
      schedule.push({ key, recipeId: t.recipeId, recipeTitle: t.recipeTitle, step: t.step, fireAt: t.state.endsAt })
    }
  }
  const cancel = Object.keys(known).filter((key) => !(key in next))
  return { schedule, cancel, next }
}

/** Converts the url-safe base64 public key into the bytes the push API expects. */
export function vapidKey(base64: string): Uint8Array<ArrayBuffer> {
  const padded = base64.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(base64.length / 4) * 4, '=')
  const raw = atob(padded)
  const bytes = new Uint8Array(new ArrayBuffer(raw.length))
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i)
  return bytes
}
