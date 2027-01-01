/** A countdown that is either running (`endsAt` set) or paused (`endsAt` null, `leftMs` holds the rest). */
export interface TimerState {
  /** Length in seconds, used to draw the progress ring. Grows when time is added. */
  total: number
  endsAt: number | null
  leftMs: number
}

export const startTimer = (seconds: number, now: number): TimerState => ({
  total: seconds,
  endsAt: now + seconds * 1000,
  leftMs: seconds * 1000,
})

export const isRunning = (t: TimerState): boolean => t.endsAt !== null

export const remainingMs = (t: TimerState, now: number): number =>
  t.endsAt === null ? t.leftMs : Math.max(0, t.endsAt - now)

export const pauseTimer = (t: TimerState, now: number): TimerState =>
  t.endsAt === null ? t : { ...t, endsAt: null, leftMs: remainingMs(t, now) }

export const resumeTimer = (t: TimerState, now: number): TimerState =>
  t.endsAt === null ? { ...t, endsAt: now + t.leftMs } : t

export function addTime(t: TimerState, seconds: number, now: number): TimerState {
  const left = remainingMs(t, now) + seconds * 1000
  return { total: t.total + seconds, endsAt: t.endsAt === null ? null : now + left, leftMs: left }
}

/** 0 when just started, 1 when finished. */
export const progress = (t: TimerState, now: number): number =>
  t.total > 0 ? Math.min(1, Math.max(0, 1 - remainingMs(t, now) / (t.total * 1000))) : 1
