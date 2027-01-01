// Push notification handlers, loaded into the generated service worker (see vite.config.ts).

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    // Not JSON: fall back to the defaults below.
  }
  // Every push must show a notification (iOS revokes subscriptions that stay silent).
  event.waitUntil(
    self.registration.showNotification(data.title || 'Kouzina', {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      tag: data.tag,
      renotify: true,
      requireInteraction: true,
      vibrate: [300, 150, 300, 150, 600],
      data: { url: data.url || '/' },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || '/', self.location.origin).href
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      const open = windows.find((w) => new URL(w.url).origin === self.location.origin)
      if (open) {
        await open.focus()
        if ('navigate' in open) await open.navigate(url).catch(() => {})
      } else {
        await self.clients.openWindow(url)
      }
    })(),
  )
})
