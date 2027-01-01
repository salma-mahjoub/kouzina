import { describe, expect, it } from 'vitest'
import { validateRecipe } from './validate'

const ok = { title: 'Cake', ingredients: ['200 g flour'], source: '' }

describe('validateRecipe', () => {
  it('accepts a title and one ingredient, with no steps or source', () => {
    expect(validateRecipe(ok)).toEqual({})
  })

  it('requires a title, ignoring spaces', () => {
    expect(validateRecipe({ ...ok, title: '   ' })).toEqual({ title: 'titleRequired' })
  })

  it('requires at least one non-empty ingredient', () => {
    expect(validateRecipe({ ...ok, ingredients: [] })).toEqual({ ingredients: 'ingredientsRequired' })
    expect(validateRecipe({ ...ok, ingredients: ['', '  '] })).toEqual({ ingredients: 'ingredientsRequired' })
  })

  it('does not count a section title as an ingredient', () => {
    expect(validateRecipe({ ...ok, ingredients: ['## Ganache'] })).toEqual({ ingredients: 'ingredientsRequired' })
  })

  it('reports every problem at once', () => {
    expect(validateRecipe({ title: '', ingredients: [], source: '' })).toEqual({
      title: 'titleRequired',
      ingredients: 'ingredientsRequired',
    })
  })

  it('accepts an empty source or an http(s) link, rejects anything else', () => {
    expect(validateRecipe({ ...ok, source: 'https://example.com/a?b=1' })).toEqual({})
    expect(validateRecipe({ ...ok, source: ' http://example.com ' })).toEqual({})
    expect(validateRecipe({ ...ok, source: 'example.com' })).toEqual({ source: 'sourceInvalid' })
    expect(validateRecipe({ ...ok, source: 'javascript:alert(1)' })).toEqual({ source: 'sourceInvalid' })
  })
})
