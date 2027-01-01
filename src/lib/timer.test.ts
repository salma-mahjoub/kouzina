import { describe, expect, it } from 'vitest'
import { addTime, isRunning, pauseTimer, progress, remainingMs, resumeTimer, startTimer } from './timer'

describe('timer', () => {
  it('counts down from the start time', () => {
    const t = startTimer(60, 1000)
    expect(isRunning(t)).toBe(true)
    expect(remainingMs(t, 1000)).toBe(60_000)
    expect(remainingMs(t, 31_000)).toBe(30_000)
  })

  it('never goes below zero', () => {
    expect(remainingMs(startTimer(10, 0), 99_999)).toBe(0)
  })

  it('keeps the remaining time while paused, then resumes from it', () => {
    const paused = pauseTimer(startTimer(60, 0), 20_000)
    expect(isRunning(paused)).toBe(false)
    expect(remainingMs(paused, 500_000)).toBe(40_000)
    const resumed = resumeTimer(paused, 100_000)
    expect(isRunning(resumed)).toBe(true)
    expect(remainingMs(resumed, 110_000)).toBe(30_000)
  })

  it('adds time to a running or a paused timer', () => {
    expect(remainingMs(addTime(startTimer(60, 0), 60, 10_000), 10_000)).toBe(110_000)
    expect(remainingMs(addTime(pauseTimer(startTimer(60, 0), 10_000), 30, 99_000), 99_000)).toBe(80_000)
  })

  it('reports progress from 0 to 1', () => {
    const t = startTimer(100, 0)
    expect(progress(t, 0)).toBe(0)
    expect(progress(t, 25_000)).toBeCloseTo(0.25)
    expect(progress(t, 200_000)).toBe(1)
  })
})
