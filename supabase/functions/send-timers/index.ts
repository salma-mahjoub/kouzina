// Sends the push notifications of timers that have ended. Called every 30 seconds by pg_cron
// (see supabase/push-cron.sql), only when something is due.
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const GRACE_MS = 3_000
const REPEAT_EVERY_MS = 30_000
const MAX_AGE_MS = 30 * 60_000

Deno.serve(async (req) => {
  if (req.headers.get('x-cron-secret') !== Deno.env.get('CRON_SECRET')) {
    return new Response('forbidden', { status: 403 })
  }

  webpush.setVapidDetails(
    Deno.env.get('VAPID_SUBJECT')!,
    Deno.env.get('VAPID_PUBLIC_KEY')!,
    Deno.env.get('VAPID_PRIVATE_KEY')!,
  )
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)

  // Delete-and-return claims each alert exactly once, even if two runs overlap.
  const { data: due, error } = await db
    .from('timer_alerts')
    .delete()
    .lte('fire_at', new Date(Date.now() - GRACE_MS).toISOString())
    .select('user_id, key, fire_at, title, body, url, repeats')
  if (error) return new Response(error.message, { status: 500 })
  if (!due?.length) return Response.json({ sent: 0 })

  // An alert that is very old (the server was down) is no longer useful.
  const fresh = due.filter((a) => Date.now() - new Date(a.fire_at).getTime() < MAX_AGE_MS)
  const users = [...new Set(fresh.map((a) => a.user_id))]
  const { data: subs } = await db.from('push_subscriptions').select('user_id, endpoint, p256dh, auth').in('user_id', users)

  let sent = 0
  const delivered = new Set<string>()
  const failures: { status?: number; message: string }[] = []
  const gone: { user_id: string; endpoint: string }[] = []
  await Promise.all(
    fresh.flatMap((alert) =>
      (subs ?? [])
        .filter((s) => s.user_id === alert.user_id)
        .map(async (s) => {
          try {
            await webpush.sendNotification(
              { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
              JSON.stringify({ title: alert.title, body: alert.body, url: alert.url, tag: alert.key }),
              { TTL: 600, urgency: 'high' },
            )
            sent++
            delivered.add(`${alert.user_id}:${alert.key}`)
          } catch (e) {
            // 404 / 410: the phone removed the subscription. Forget it.
            const status = (e as { statusCode?: number }).statusCode
            const message = String((e as { body?: string }).body ?? (e as Error).message).slice(0, 200)
            console.error('push failed', status, message)
            failures.push({ status, message })
            if (status === 404 || status === 410) gone.push({ user_id: s.user_id, endpoint: s.endpoint })
          }
        }),
    ),
  )
  for (const g of gone) await db.from('push_subscriptions').delete().match(g)

  // A timer keeps nagging (a phone timer rings until you stop it, a notification only dings once):
  // put the alert back for another round until the app is opened and removes it.
  const again = fresh
    .filter((a) => a.repeats > 0 && delivered.has(`${a.user_id}:${a.key}`))
    .map((a) => ({ ...a, fire_at: new Date(Date.now() + REPEAT_EVERY_MS).toISOString(), repeats: a.repeats - 1 }))
  if (again.length) await db.from('timer_alerts').upsert(again, { ignoreDuplicates: true })

  return Response.json({ sent, removed: gone.length, failures })
})
