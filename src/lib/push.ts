import { get } from 'svelte/store'
import { alertKey, diffAlerts, vapidKey, type PendingAlert } from './alerts'
import { activeTimers, ringing } from './cooking'
import { tr } from './i18n'
import { supabase } from './supabase'

/**
 * Lets a timer wake the phone when the app is closed. While a timer runs, an alert row is kept
 * on the server; the send-timers function turns it into a push notification when it is due.
 * Everything here is best effort: without permission, a connection or the server setup, timers
 * still work and ring inside the app.
 */

const PUBLIC_KEY = __VAPID_PUBLIC_KEY__
/** Extra notifications, 30 s apart, if the timer is not acknowledged: about 2 min 30 of nagging. */
const REPEATS = 5

export function pushSupported(): boolean {
  return (
    !!PUBLIC_KEY &&
    typeof Notification !== 'undefined' &&
    'serviceWorker' in navigator &&
    'PushManager' in window
  )
}

async function userId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession()
  return data.session?.user.id ?? null
}

let registered = false
let resync: (() => void) | null = null

/**
 * Asks for permission (the first time) and registers this device. Call it from a tap: iPhones
 * only show the permission question in answer to one.
 */
export async function enablePush(): Promise<boolean> {
  if (!pushSupported()) return false
  try {
    if (Notification.permission === 'default') await Notification.requestPermission()
    if (Notification.permission !== 'granted') return false
    if (registered) return true
    const id = await userId()
    if (!id) return false
    const registration = await navigator.serviceWorker.ready
    const subscription =
      (await registration.pushManager.getSubscription()) ??
      (await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: vapidKey(PUBLIC_KEY!) }))
    const json = subscription.toJSON()
    if (!json.endpoint || !json.keys) return false
    const { error } = await supabase
      .from('push_subscriptions')
      .upsert({ user_id: id, endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth })
    if (error) return false
    registered = true
    resync?.()
    return true
  } catch {
    return false
  }
}

async function schedule(alert: PendingAlert): Promise<boolean> {
  const id = await userId()
  if (!id) return false
  const t = get(tr)
  const row = {
    user_id: id,
    key: alert.key,
    fire_at: new Date(alert.fireAt).toISOString(),
    title: alert.recipeTitle,
    body: `${t('timerReady')} ${t('timerReadyStep', { n: alert.step + 1 })}`,
    url: `/#/cook/${alert.recipeId}`,
  }
  const { error } = await supabase.from('timer_alerts').upsert({ ...row, repeats: REPEATS })
  // Server not upgraded yet (no `repeats` column): still send a single notification.
  if (error?.code === '42703' || error?.code === 'PGRST204') {
    return !(await supabase.from('timer_alerts').upsert(row)).error
  }
  return !error
}

async function cancel(keys: string[]): Promise<void> {
  if (keys.length) await supabase.from('timer_alerts').delete().in('key', keys)
}

/** Keeps the server's alerts in step with the running timers. Call once, from the app shell. */
export function startPushSync(): () => void {
  let known: Record<string, number> = {}

  const sync = () => {
    if (!registered || !navigator.onLine) return
    const plan = diffAlerts(known, get(activeTimers), Date.now())
    known = plan.next
    for (const alert of plan.schedule) {
      // If saving fails, forget it so the next change (or coming back online) tries again.
      void schedule(alert).then((ok) => {
        if (!ok && known[alert.key] === alert.fireAt) delete known[alert.key]
      })
    }
    void cancel(plan.cancel).catch(() => {})
  }

  const stop = activeTimers.subscribe(() => {
    // The device is registered on the first timer started by a tap; timers restored after a
    // reload are synced as soon as that registration is confirmed.
    if (registered) sync()
    else if (pushSupported() && Notification.permission === 'granted') void enablePush()
  })
  resync = sync
  // A timer that rings in the app (including after opening it from a notification) stops the nagging.
  const stopRinging = ringing.subscribe((list) => {
    if (pushSupported() && list.length) void cancel(list.map((r) => alertKey(r.recipeId, r.step))).catch(() => {})
  })
  const online = () => {
    known = {}
    sync()
  }
  window.addEventListener('online', online)
  return () => {
    stop()
    stopRinging()
    resync = null
    window.removeEventListener('online', online)
  }
}

/** Removes this device and its alerts, before signing out, so nothing rings for the wrong account. */
export async function forgetDevice(): Promise<void> {
  try {
    const id = await userId()
    if (!id) return
    await supabase.from('timer_alerts').delete().eq('user_id', id)
    if ('serviceWorker' in navigator) {
      // getRegistration() answers at once; `ready` would wait forever where no worker is installed.
      const subscription = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription()
      if (subscription) await supabase.from('push_subscriptions').delete().eq('endpoint', subscription.endpoint)
    }
    registered = false
  } catch {
    // Offline: the stale rows are harmless and are removed by the function once they fail.
  }
}
