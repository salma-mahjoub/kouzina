import type { Category } from './types'

export function categoryLabel(c: Category, tr: (key: string) => string): string {
  return c.key ? tr(c.key) : (c.name ?? '')
}

/** Lowercase, accent-free text for forgiving search. */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}
