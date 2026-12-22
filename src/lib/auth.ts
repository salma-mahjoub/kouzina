import type { Session } from '@supabase/supabase-js'
import { writable } from 'svelte/store'
import { supabase } from './supabase'
import { toPseudoEmail, usernameFromEmail } from './username'

export { toPseudoEmail, usernameFromEmail }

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
