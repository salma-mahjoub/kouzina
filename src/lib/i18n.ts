import { derived, get, writable } from 'svelte/store'

export type Lang = 'fr' | 'en'

const STORAGE_KEY = 'recipes.lang'

const dictionaries: Record<Lang, Record<string, string>> = {
  fr: {
    appName: 'Recettes',
    save: 'Enregistrer',
    cancel: 'Annuler',
    delete: 'Supprimer',
    newRecipe: 'Nouvelle recette',
    search: 'Rechercher une recette',
    all: 'Toutes',
    sweet: 'Sucré',
    savory: 'Salé',
    servings: '{n} personnes',
    tagline: 'Tes recettes, toujours à portée de main.',
  },
  en: {
    appName: 'Recipes',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    newRecipe: 'New recipe',
    search: 'Search recipes',
    all: 'All',
    sweet: 'Sweet',
    savory: 'Savory',
    servings: '{n} servings',
    tagline: 'Your recipes, always at hand.',
  },
}

function initialLang(): Lang {
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'fr' || saved === 'en') return saved
  }
  if (typeof navigator !== 'undefined' && navigator.language?.startsWith('en')) return 'en'
  return 'fr'
}

export const lang = writable<Lang>(initialLang())

lang.subscribe((value) => {
  if (typeof localStorage !== 'undefined') localStorage.setItem(STORAGE_KEY, value)
  if (typeof document !== 'undefined') document.documentElement.lang = value
})

function translate(l: Lang, key: string, vars?: Record<string, string | number>): string {
  const text = dictionaries[l][key] ?? key
  if (!vars) return text
  return text.replace(/\{(\w+)\}/g, (_, name) => String(vars[name] ?? `{${name}}`))
}

export function t(key: string, vars?: Record<string, string | number>): string {
  return translate(get(lang), key, vars)
}

/** Reactive version for components: `$tr('save')`. */
export const tr = derived(lang, (l) => (key: string, vars?: Record<string, string | number>) =>
  translate(l, key, vars),
)
