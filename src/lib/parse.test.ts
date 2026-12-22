import { describe, expect, it } from 'vitest'
import { parseRecipeText } from './parse'

describe('parseRecipeText', () => {
  it('splits French sections', () => {
    const r = parseRecipeText(
      'Gâteau au yaourt\n\nIngrédients:\n- 1 yaourt\n• 3 oeufs\n\nÉtapes:\n1. Mélanger\n2) Cuire 30 min',
    )
    expect(r.title).toBe('Gâteau au yaourt')
    expect(r.ingredients).toEqual(['1 yaourt', '3 oeufs'])
    expect(r.steps).toEqual(['Mélanger', 'Cuire 30 min'])
    expect(r.notes).toBe('')
  })
  it('splits English sections', () => {
    const r = parseRecipeText('Ingredients\n- 2 eggs\nPreparation\nWhisk\nBake')
    expect(r.title).toBeUndefined()
    expect(r.ingredients).toEqual(['2 eggs'])
    expect(r.steps).toEqual(['Whisk', 'Bake'])
  })
  it('keeps notes sections and text before headings', () => {
    const r = parseRecipeText('Pancakes\nSuper facile !\nIngredients:\n- flour\nSteps:\n- mix\nNotes:\nBon avec du miel')
    expect(r.title).toBe('Pancakes')
    expect(r.notes).toContain('Super facile !')
    expect(r.notes).toContain('Bon avec du miel')
  })
  it('puts everything in notes when there are no headings', () => {
    const raw = 'Un truc délicieux\nmélangez tout et enfournez'
    const r = parseRecipeText(raw)
    expect(r.ingredients).toEqual([])
    expect(r.steps).toEqual([])
    expect(r.notes).toBe(raw)
  })
  it('handles empty input', () => {
    expect(parseRecipeText('  \n ')).toEqual({ ingredients: [], steps: [], notes: '' })
  })
})
