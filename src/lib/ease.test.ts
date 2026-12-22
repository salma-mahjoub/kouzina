import { describe, expect, it } from 'vitest'
import { bezier, iosEase } from './ease'

describe('bezier easing', () => {
  it('starts at 0 and ends at 1', () => {
    expect(iosEase(0)).toBe(0)
    expect(iosEase(1)).toBe(1)
  })
  it('is monotonic and front-loaded for the iOS curve', () => {
    let prev = 0
    for (let i = 1; i <= 20; i++) {
      const v = iosEase(i / 20)
      expect(v).toBeGreaterThanOrEqual(prev)
      prev = v
    }
    expect(iosEase(0.5)).toBeGreaterThan(0.7)
  })
  it('is the identity for a linear curve', () => {
    expect(bezier(0, 0, 1, 1)(0.3)).toBeCloseTo(0.3, 3)
  })
})
