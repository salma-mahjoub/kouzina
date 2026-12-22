import { describe, expect, it } from 'vitest'
import { toPseudoEmail, usernameFromEmail } from './username'

describe('toPseudoEmail', () => {
  it('lowercases and trims', () => {
    expect(toPseudoEmail(' Salma ')).toBe('salma@recipes.invalid')
  })
  it('accepts dots, dashes and underscores', () => {
    expect(toPseudoEmail('a.b_c-d')).toBe('a.b_c-d@recipes.invalid')
  })
  it('rejects spaces and symbols', () => {
    expect(() => toPseudoEmail('a b')).toThrow()
    expect(() => toPseudoEmail('a@b.com')).toThrow()
  })
  it('rejects names that are too short or too long', () => {
    expect(() => toPseudoEmail('ab')).toThrow()
    expect(() => toPseudoEmail('a'.repeat(31))).toThrow()
  })
})

describe('usernameFromEmail', () => {
  it('returns the part before the @', () => {
    expect(usernameFromEmail('salma@recipes.invalid')).toBe('salma')
    expect(usernameFromEmail(undefined)).toBe('')
  })
})
