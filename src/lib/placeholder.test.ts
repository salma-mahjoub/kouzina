import { describe, expect, it } from 'vitest'
import { hashSeed, pickDistinct, placeholderKind } from './placeholder'

describe('placeholder', () => {
  it('maps default categories to their own family and everything else to neutral', () => {
    expect(placeholderKind('sweet')).toBe('sweet')
    expect(placeholderKind('savory')).toBe('savory')
    expect(placeholderKind(null)).toBe('other')
    expect(placeholderKind(undefined)).toBe('other')
  })

  it('is stable for the same seed', () => {
    expect(hashSeed('abc')).toBe(hashSeed('abc'))
    expect(pickDistinct(['a', 'b', 'c', 'd', 'e'], 'recipe-1', 3)).toEqual(pickDistinct(['a', 'b', 'c', 'd', 'e'], 'recipe-1', 3))
  })

  it('never repeats a drawing and never asks for more than exist', () => {
    const pool = ['a', 'b', 'c', 'd']
    for (const seed of ['x', 'y', 'z', 'recipe-42', '']) {
      const out = pickDistinct(pool, seed, 3)
      expect(new Set(out).size).toBe(3)
    }
    expect(pickDistinct(['a', 'b'], 's', 5)).toHaveLength(2)
  })

  it('varies between recipes', () => {
    const pool = ['a', 'b', 'c', 'd', 'e', 'f']
    const firsts = new Set(['1', '2', '3', '4', '5', '6', '7', '8'].map((s) => pickDistinct(pool, s, 1)[0]))
    expect(firsts.size).toBeGreaterThan(2)
  })
})
