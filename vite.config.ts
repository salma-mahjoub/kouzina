import { readFileSync } from 'node:fs'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

// The app name lives in app.config.json: change it there and it updates everywhere.
const { name: appName, vapidPublicKey } = JSON.parse(readFileSync(new URL('./app.config.json', import.meta.url), 'utf8')) as {
  name: string
  vapidPublicKey?: string
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
    __APP_NAME__: JSON.stringify(appName),
    // Public by design (the private half stays on the server). VITE_VAPID_PUBLIC_KEY overrides it.
    __VAPID_PUBLIC_KEY__: JSON.stringify(process.env.VITE_VAPID_PUBLIC_KEY || vapidPublicKey || ''),
  },
  plugins: [
    svelte(),
    { name: 'app-name', transformIndexHtml: (html: string) => html.replaceAll('%APP_NAME%', appName) },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons/apple-touch-icon.png'],
      manifest: {
        name: appName,
        short_name: appName,
        description: 'Mes recettes, partout, même hors connexion.',
        theme_color: '#b3261e',
        background_color: '#faf5ec',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { navigateFallback: '/index.html', importScripts: ['push-sw.js'] },
    }),
  ],
})
