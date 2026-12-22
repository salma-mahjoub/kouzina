import { describe, expect, it } from 'vitest'
import { formatRecoveryCode, normalizeRecoveryCode } from './recovery'

describe('recovery code helpers', () => {
  it('normalizes case, spaces and dashes', () => {
    expect(normalizeRecoveryCode(' abcd-efgh 2345-6789 ')).toBe('ABCDEFGH23456789')
  })
  it('formats into groups of four', () => {
    expect(formatRecoveryCode('abcdefgh23456789')).toBe('ABCD-EFGH-2345-6789')
  })
  it('formats partial input while typing', () => {
    expect(formatRecoveryCode('abcde')).toBe('ABCD-E')
    expect(formatRecoveryCode('')).toBe('')
  })
  it('ignores characters beyond 16', () => {
    expect(normalizeRecoveryCode('ABCDEFGH23456789ZZZ')).toBe('ABCDEFGH23456789')
  })
})
