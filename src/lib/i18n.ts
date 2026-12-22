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
    username: 'Pseudo',
    password: 'Mot de passe',
    signIn: 'Se connecter',
    signUp: 'Créer un compte',
    noAccount: 'Pas encore de compte ?',
    haveAccount: 'Déjà un compte ?',
    signOut: 'Déconnexion',
    loading: 'Chargement…',
    invalidUsername: '3 à 30 caractères : lettres, chiffres, point, tiret ou _.',
    passwordTooShort: 'Mot de passe : 6 caractères minimum.',
    invalidCredentials: 'Pseudo ou mot de passe incorrect.',
    userExists: 'Ce pseudo est déjà pris.',
    confirmationRequired: "Désactive 'Confirm email' dans Supabase.",
    genericError: 'Une erreur est survenue. Réessaie.',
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
    username: 'Username',
    password: 'Password',
    signIn: 'Sign in',
    signUp: 'Create account',
    noAccount: 'No account yet?',
    haveAccount: 'Already have an account?',
    signOut: 'Sign out',
    loading: 'Loading…',
    invalidUsername: '3 to 30 characters: letters, digits, dot, dash or _.',
    passwordTooShort: 'Password: 6 characters minimum.',
    invalidCredentials: 'Wrong username or password.',
    userExists: 'This username is already taken.',
    confirmationRequired: "Turn off 'Confirm email' in Supabase.",
    genericError: 'Something went wrong. Please retry.',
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
