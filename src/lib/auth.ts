import type { Session } from '@supabase/supabase-js'
import { writable } from 'svelte/store'
import { supabase } from './supabase'
import { toPseudoEmail, usernameFromEmail } from './username'

export { toPseudoEmail, usernameFromEmail }

/** A freshly issued recovery code waiting to be shown (and noted down) by the user. */
export const pendingRecoveryCode = writable<string | null>(null)

/** `undefined` while loading, `null` when signed out. */
export const session = writable<Session | null | undefined>(undefined)

supabase.auth.getSession().then(({ data }) => session.set(data.session))
supabase.auth.onAuthStateChange((_event, next) => session.set(next))

export async function signIn(username: string, password: string): Promise<void> {
  const { error } = await supabase.auth.signInWithPassword({ email: toPseudoEmail(username), password })
  if (error) throw error
}

export async function signUp(username: string, password: string): Promise<void> {
  const { data, error } = await supabase.auth.signUp({ email: toPseudoEmail(username), password })
  if (error) throw error
  if (!data.session) throw new Error('confirmationRequired')
  try {
    pendingRecoveryCode.set(await createRecoveryCode())
  } catch {
    // Recovery SQL not installed yet: the account still works, the code can be generated from the profile.
  }
}

export async function signOut(): Promise<void> {
  await supabase.auth.signOut()
}

/** Re-checks the current password, then sets the new one. */
export async function changePassword(username: string, oldPassword: string, newPassword: string): Promise<void> {
  const { error: wrong } = await supabase.auth.signInWithPassword({
    email: toPseudoEmail(username),
    password: oldPassword,
  })
  if (wrong) throw new Error('wrongOldPassword')
  const { error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) throw error
}

/** Creates (or replaces) the signed-in user's recovery code and returns it. */
export async function createRecoveryCode(): Promise<string> {
  const { data, error } = await supabase.rpc('create_recovery_code')
  if (error || typeof data !== 'string') throw error ?? new Error('genericError')
  return data
}

/** Resets a forgotten password with the recovery code. Returns the new code, then signs the user in. */
export async function resetPasswordWithCode(username: string, code: string, newPassword: string): Promise<void> {
  const { data, error } = await supabase.rpc('reset_password', {
    p_email: toPseudoEmail(username),
    p_code: code,
    p_password: newPassword,
  })
  if (error || typeof data !== 'string') throw new Error('invalidRecovery')
  pendingRecoveryCode.set(data)
  await signIn(username, newPassword)
}

/** Re-checks the password, then renames the account. Throws 'usernameTaken' or 'wrongOldPassword'. */
export async function changeUsername(currentUsername: string, newUsername: string, password: string): Promise<void> {
  const newEmail = toPseudoEmail(newUsername)
  const { error: wrong } = await supabase.auth.signInWithPassword({ email: toPseudoEmail(currentUsername), password })
  if (wrong) throw new Error('wrongOldPassword')
  const { data, error } = await supabase.rpc('rename_user', { p_new_email: newEmail })
  if (error || data !== true) throw new Error('usernameTaken')
  await supabase.auth.refreshSession()
}
