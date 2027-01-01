import { countIngredients } from './ingredients'

export interface RecipeDraft {
  title: string
  ingredients: string[]
  source: string
}

export type RecipeErrors = Partial<Record<'title' | 'ingredients' | 'source', string>>

function isWebLink(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** Returns a translation key per invalid field. Steps and notes are optional. */
export function validateRecipe(draft: RecipeDraft): RecipeErrors {
  const errors: RecipeErrors = {}
  if (!draft.title.trim()) errors.title = 'titleRequired'
  if (countIngredients(draft.ingredients) === 0) errors.ingredients = 'ingredientsRequired'
  const source = draft.source.trim()
  if (source && !isWebLink(source)) errors.source = 'sourceInvalid'
  return errors
}
