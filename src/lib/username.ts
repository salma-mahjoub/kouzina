const PSEUDO_DOMAIN = 'recipes.invalid'
const VALID = /^[a-z0-9_.-]{3,30}$/

/** Users type a username; Supabase Auth wants an email, so we derive an internal one. */
export function toPseudoEmail(username: string): string {
  const name = username.trim().toLowerCase()
  if (!VALID.test(name)) throw new Error('invalidUsername')
  return `${name}@${PSEUDO_DOMAIN}`
}

/** Reverse of `toPseudoEmail`: the username shown in the UI. */
export function usernameFromEmail(email: string | undefined): string {
  return (email ?? '').split('@')[0]
}
