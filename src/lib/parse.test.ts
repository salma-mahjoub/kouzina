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

describe('parseRecipeText with chatbot formatting', () => {
  it('handles markdown headings, bold, emojis and qualifiers', () => {
    const r = parseRecipeText(
      [
        '# 🍰 Gâteau au chocolat fondant',
        '',
        'Un classique facile et rapide.',
        '',
        '## 🛒 Ingrédients (pour 6 personnes)',
        '- **200 g** de chocolat noir',
        '- 3 œufs',
        '* 2.5 dl de crème',
        '',
        '## 👩‍🍳 Préparation',
        '1. Préchauffer le four à 180°C.',
        '2. Faire fondre le chocolat.',
        '',
        '**Astuces :**',
        '- Ne pas trop cuire.',
      ].join('\n'),
    )
    expect(r.title).toBe('Gâteau au chocolat fondant')
    expect(r.ingredients).toEqual(['200 g de chocolat noir', '3 œufs', '2.5 dl de crème'])
    expect(r.steps).toEqual(['Préchauffer le four à 180°C.', 'Faire fondre le chocolat.'])
    expect(r.notes).toContain('Un classique facile et rapide.')
    expect(r.notes).toContain('Ne pas trop cuire.')
  })

  it('handles "Étape N :" lines with and without inline text', () => {
    const r = parseRecipeText('Ingrédients :\n- farine\n\nÉtape 1 : Mélanger la farine.\nÉtape 2\nCuire 20 min.')
    expect(r.steps).toEqual(['Mélanger la farine.', 'Cuire 20 min.'])
  })

  it('recognises "Ingrédients nécessaires" and "Étapes de préparation"', () => {
    const r = parseRecipeText('Ingrédients nécessaires :\nsucre\nÉtapes de préparation :\nmélanger')
    expect(r.ingredients).toEqual(['sucre'])
    expect(r.steps).toEqual(['mélanger'])
  })

  it('turns a sub-recipe line inside the ingredients into a section title', () => {
    const out = parseRecipeText('Gâteau\nIngrédients :\nPour la pâte :\n- 200 g de farine\n- 2 oeufs\n**Ganache**\n- 100 g de chocolat\nÉtapes :\n1. Mélanger.')
    expect(out.ingredients).toEqual(['## Pâte', '200 g de farine', '2 oeufs', '## Ganache', '100 g de chocolat'])
    expect(out.steps).toEqual(['Mélanger.'])
  })

  it('does not mistake a normal ingredient for a section title', () => {
    const out = parseRecipeText('Ingrédients :\n- 200 g de farine :\n- sel\nÉtapes :\n1. Cuire.')
    expect(out.ingredients.some((l) => l.startsWith('## '))).toBe(false)
  })
})
