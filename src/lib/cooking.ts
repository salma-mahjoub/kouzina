import { get, writable } from 'svelte/store'
import { startAlarm } from './alarm'
import {
  addTime,
  isRunning,
  pauseTimer,
  remainingMs,
  resumeTimer,
  startTimer,
  type TimerState,
} from './timer'

/**
 * Cooking progress and timers live here, outside the cooking screen, so leaving that screen
 * (to read another recipe, or to prepare something else) loses nothing. Everything is kept in
 * localStorage, so a reload or a closed app does not lose it either.
 */

export interface ActiveTimer {
  recipeId: string
  recipeTitle: string
  step: number
  state: TimerState
}
export type Ringing = Pick<ActiveTimer, 'recipeId' | 'recipeTitle' | 'step'>
type Sessions = Record<string, { step: number; at: number }>
interface Saved {
  sessions: Sessions
  timers: ActiveTimer[]
}

const KEY = 'recipes.cooking'
const SESSION_TTL = 12 * 3_600_000
const STALE_TIMER = 6 * 3_600_000

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null
const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)

function validTimer(v: unknown): v is ActiveTimer {
  if (!isObject(v) || !isObject(v.state)) return false
  const s = v.state
  return (
    typeof v.recipeId === 'string' &&
    typeof v.recipeTitle === 'string' &&
    isNumber(v.step) &&
    isNumber(s.total) &&
    isNumber(s.leftMs) &&
    (s.endsAt === null || isNumber(s.endsAt))
  )
}

/** Validates what was read from storage and drops what is too old to matter. */
export function pruneSaved(raw: unknown, now: number): Saved {
  const out: Saved = { sessions: {}, timers: [] }
  if (!isObject(raw)) return out
  if (isObject(raw.sessions)) {
    for (const [id, entry] of Object.entries(raw.sessions)) {
      if (isObject(entry) && isNumber(entry.step) && isNumber(entry.at) && now - entry.at <= SESSION_TTL) {
        out.sessions[id] = { step: Math.max(0, Math.floor(entry.step)), at: entry.at }
      }
    }
  }
  if (Array.isArray(raw.timers)) {
    out.timers = raw.timers
      .filter(validTimer)
      // A timer that ended a moment ago still has to ring when the app is reopened.
      .filter((t) => !isRunning(t.state) || remainingMs(t.state, now) > 0 || now - (t.state.endsAt ?? now) <= STALE_TIMER)
  }
  return out
}

/** The step to open a recipe at: where the user left off, kept inside the recipe. */
export function resumeStep(sessions: Sessions, recipeId: string, total: number): number {
  const saved = sessions[recipeId]?.step ?? 0
  return Math.max(0, Math.min(saved, total - 1))
}

/** Splits timers into those still counting and those that ran out, keeping their order. */
export function collectFinished(timers: ActiveTimer[], now: number): { remaining: ActiveTimer[]; finished: ActiveTimer[] } {
  const remaining: ActiveTimer[] = []
  const finished: ActiveTimer[] = []
  for (const t of timers) (isRunning(t.state) && remainingMs(t.state, now) <= 0 ? finished : remaining).push(t)
  return { remaining, finished }
}

// ---------------------------------------------------------------- stores

function load(): Saved {
  try {
    return pruneSaved(JSON.parse(localStorage.getItem(KEY) ?? 'null'), Date.now())
  } catch {
    return { sessions: {}, timers: [] }
  }
}

const initial = load()
export const cookingSessions = writable<Sessions>(initial.sessions)
export const activeTimers = writable<ActiveTimer[]>(initial.timers)
/** Timers that just ended and wait for the user to acknowledge them. */
export const ringing = writable<Ringing[]>([])
/** Current time, refreshed while timers run, so countdowns redraw. */
export const clock = writable(Date.now())

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ sessions: get(cookingSessions), timers: get(activeTimers) }))
  } catch {
    // Storage full or blocked: progress just will not survive a reload.
  }
}
cookingSessions.subscribe(save)
activeTimers.subscribe(save)

// ---------------------------------------------------------------- progress

export function rememberStep(recipeId: string, step: number): void {
  cookingSessions.update((s) => ({ ...s, [recipeId]: { step, at: Date.now() } }))
}

export function forgetSession(recipeId: string): void {
  cookingSessions.update((s) => {
    const { [recipeId]: _dropped, ...rest } = s
    return rest
  })
}

// ---------------------------------------------------------------- timers

const same = (t: ActiveTimer, recipeId: string, step: number) => t.recipeId === recipeId && t.step === step

function change(recipeId: string, step: number, fn: (t: ActiveTimer) => ActiveTimer | null) {
  activeTimers.update((list) => list.flatMap((t) => (same(t, recipeId, step) ? (fn(t) ?? []) : [t])))
}

export function launchTimer(recipe: { id: string; title: string }, step: number, seconds: number): void {
  const now = Date.now()
  clock.set(now)
  const entry: ActiveTimer = { recipeId: recipe.id, recipeTitle: recipe.title, step, state: startTimer(seconds, now) }
  activeTimers.update((list) => [...list.filter((t) => !same(t, recipe.id, step)), entry])
}

export const toggleTimer = (recipeId: string, step: number): void =>
  change(recipeId, step, (t) => ({
    ...t,
    state: isRunning(t.state) ? pauseTimer(t.state, Date.now()) : resumeTimer(t.state, Date.now()),
  }))

export const extendTimer = (recipeId: string, step: number, seconds: number): void =>
  change(recipeId, step, (t) => ({ ...t, state: addTime(t.state, seconds, Date.now()) }))

export const stopTimer = (recipeId: string, step: number): void => change(recipeId, step, () => null)

let stopAlarm: (() => void) | null = null

/** Acknowledges the oldest ringing timer, optionally restarting it for a little longer. */
export function dismissRinging(extraSeconds = 0): void {
  const [first, ...rest] = get(ringing)
  ringing.set(rest)
  if (first && extraSeconds) launchTimer({ id: first.recipeId, title: first.recipeTitle }, first.step, extraSeconds)
  if (rest.length === 0) {
    stopAlarm?.()
    stopAlarm = null
  }
}

/** Checks the timers a few times a second and rings the ones that ran out. Call once, from the app shell. */
export function startTimerEngine(): () => void {
  const tick = () => {
    const now = Date.now()
    const list = get(activeTimers)
    if (list.length === 0) return
    clock.set(now)
    const { remaining, finished } = collectFinished(list, now)
    if (finished.length === 0) return
    activeTimers.set(remaining)
    ringing.update((r) => [...r, ...finished.map(({ recipeId, recipeTitle, step }) => ({ recipeId, recipeTitle, step }))])
    stopAlarm ??= startAlarm()
  }
  tick()
  const every = setInterval(tick, 250)
  document.addEventListener('visibilitychange', tick)
  return () => {
    clearInterval(every)
    document.removeEventListener('visibilitychange', tick)
    stopAlarm?.()
    stopAlarm = null
  }
}

/** Forgets everything, for example when another account signs in on this device. */
export function resetCooking(): void {
  cookingSessions.set({})
  activeTimers.set([])
  ringing.set([])
  stopAlarm?.()
  stopAlarm = null
}
