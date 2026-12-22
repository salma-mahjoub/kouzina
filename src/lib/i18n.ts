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
    addCategory: 'Nouvelle catégorie',
    categoryName: 'Nom de la catégorie',
    add: 'Ajouter',
    noRecipes: 'Aucune recette pour le moment',
    noRecipesHint: 'Appuie sur « Nouvelle recette » pour commencer.',
    noResults: 'Rien ne correspond à ta recherche.',
    offline: 'Hors connexion',
    syncing: 'Synchronisation…',
    pending: '{n} en attente',
    synced: 'À jour',
    syncError: 'Synchro impossible',
    title: 'Titre',
    category: 'Catégorie',
    noCategory: 'Sans catégorie',
    ingredients: 'Ingrédients',
    steps: 'Étapes',
    notes: 'Notes',
    source: 'Lien source',
    photo: 'Photo',
    addPhoto: 'Ajouter une photo',
    changePhoto: 'Changer la photo',
    removePhoto: 'Retirer',
    pasteTitle: 'Coller une recette',
    pasteHint: 'Colle le texte (ChatGPT, Instagram…) et je le range pour toi.',
    pasteAction: 'Ranger le texte',
    servingsLabel: 'Personnes',
    edit: 'Modifier',
    back: 'Retour',
    confirmDelete: 'Supprimer cette recette ?',
    cook: 'Mode cuisine',
    next: 'Suivant',
    previous: 'Précédent',
    finish: 'Terminé',
    stepOf: 'Étape {n} sur {total}',
    showIngredients: 'Ingrédients',
    close: 'Fermer',
    openSource: 'Ouvrir la source',
    titleRequired: 'Il faut au moins un titre.',
    addIngredient: 'Ajouter un ingrédient',
    addStep: 'Ajouter une étape',
    addNote: 'Ajouter une note',
    ingredientPlaceholder: 'ex. 200 g de farine',
    stepPlaceholder: 'Décris l’étape…',
    notePlaceholder: 'Une astuce, une variante…',
    removeItem: 'Supprimer la ligne',
    ingredientsCount: '{n} ingrédients',
    stepsCount: '{n} étapes',
    startCooking: 'Cuisiner',
    tapToCheck: 'Touche pour cocher',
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
    addCategory: 'New category',
    categoryName: 'Category name',
    add: 'Add',
    noRecipes: 'No recipes yet',
    noRecipesHint: 'Tap “New recipe” to get started.',
    noResults: 'Nothing matches your search.',
    offline: 'Offline',
    syncing: 'Syncing…',
    pending: '{n} pending',
    synced: 'Up to date',
    syncError: 'Sync failed',
    title: 'Title',
    category: 'Category',
    noCategory: 'No category',
    ingredients: 'Ingredients',
    steps: 'Steps',
    notes: 'Notes',
    source: 'Source link',
    photo: 'Photo',
    addPhoto: 'Add a photo',
    changePhoto: 'Change photo',
    removePhoto: 'Remove',
    pasteTitle: 'Paste a recipe',
    pasteHint: 'Paste the text (ChatGPT, Instagram…) and I will sort it out.',
    pasteAction: 'Sort the text',
    servingsLabel: 'Servings',
    edit: 'Edit',
    back: 'Back',
    confirmDelete: 'Delete this recipe?',
    cook: 'Cooking mode',
    next: 'Next',
    previous: 'Previous',
    finish: 'Done',
    stepOf: 'Step {n} of {total}',
    showIngredients: 'Ingredients',
    close: 'Close',
    openSource: 'Open source',
    titleRequired: 'A title is required.',
    addIngredient: 'Add an ingredient',
    addStep: 'Add a step',
    addNote: 'Add a note',
    ingredientPlaceholder: 'e.g. 200 g flour',
    stepPlaceholder: 'Describe the step…',
    notePlaceholder: 'A tip, a variation…',
    removeItem: 'Remove line',
    ingredientsCount: '{n} ingredients',
    stepsCount: '{n} steps',
    startCooking: 'Start cooking',
    tapToCheck: 'Tap to tick off',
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
