export interface Category {
  id: string
  /** Custom name; default categories use `key` ('sweet' | 'savory') which is translated. */
  name: string | null
  key: string | null
}

export interface Recipe {
  id: string
  title: string
  category_id: string | null
  ingredients: string[]
  steps: string[]
  notes: string
  source_url: string | null
  photo_path: string | null
  servings: number
  deleted: boolean
  /** ISO timestamp, set on every local edit. */
  updated_at: string
}

export type RecipeInput = Omit<Recipe, 'id' | 'updated_at' | 'deleted' | 'photo_path'> & {
  id?: string
  photo?: Blob | null
  /** Set to true to remove the existing photo. */
  removePhoto?: boolean
}

export type Op =
  | { kind: 'recipe'; recipe: Recipe }
  | { kind: 'category'; category: Category }
  | { kind: 'category-delete'; id: string }
  | { kind: 'photo'; recipeId: string; path: string; blob: Blob }
