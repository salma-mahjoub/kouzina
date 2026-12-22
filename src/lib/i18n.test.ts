import { beforeEach, describe, expect, it } from 'vitest'
import { lang, t } from './i18n'

describe('i18n', () => {
  beforeEach(() => lang.set('fr'))

  it('translates to French', () => {
    expect(t('save')).toBe('Enregistrer')
  })

  it('translates to English after switching', () => {
    lang.set('en')
    expect(t('save')).toBe('Save')
  })

  it('returns the key when it is unknown', () => {
    expect(t('nope')).toBe('nope')
  })

  it('fills in variables', () => {
    expect(t('servings', { n: 4 })).toBe('4 personnes')
  })
})
