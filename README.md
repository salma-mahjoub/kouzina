# Kouzina

[![CI](https://github.com/salma-mahjoub/kouzina/actions/workflows/ci.yml/badge.svg)](https://github.com/salma-mahjoub/kouzina/actions/workflows/ci.yml)
![Version](https://img.shields.io/badge/version-1.2.0-b3342a)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

**Live demo: https://kouzina-uqie.vercel.app**

A small, fast recipe keeper that works offline. Write a recipe on your phone or computer, save it, done.
Recipes live in the cloud, not on your device, and sync automatically when the connection comes back.

## Features

- **Offline first**: create and edit recipes with no connection; changes are queued and synced later.
- **Installable** on phone and desktop (PWA), no app store.
- **Simple sign-in**: a username and a password, no email. Everyone only sees their own recipes.
- **Recipes**: ingredients, steps, notes, source link, optional photo, categories (Sweet, Savory, or your own).
- **Paste to import**: paste text from ChatGPT, Instagram or TikTok and it is sorted into ingredients (with optional section titles) and steps.
- **Easy editing**: drag ingredients and steps to reorder them.
- **Cooking mode**: large text, one step at a time, screen stays awake, and a one-tap timer for steps that mention a duration.
- **Timer notifications**: a running timer wakes the phone with a notification, even with the app closed and the screen locked (installed app, optional setup below).
- **Portion scaling**: change the number of servings and quantities adjust.
- **French and English**, with a system / light / dark theme.
- **Forgotten password**: a one-time recovery code (no email service needed).
- **Welcome flow**: pick a language, then a short three-page introduction on first launch.
- **Responsive**: a sidebar layout on desktop, a bottom tab bar on mobile.

## Stack

Svelte, Vite, TypeScript, Supabase (auth, Postgres, storage), `vite-plugin-pwa`, Vitest.

## How offline sync works

Every change is written to a local IndexedDB cache and added to an outbox. When the app is online it sends
the outbox in order, then pulls the latest data. If the same recipe was edited in two places, the most recent
`updated_at` wins. Photos are queued separately so a failed upload never blocks a recipe. The local cache only
holds text and small thumbnails.

## Run it yourself

1. Create a free [Supabase](https://supabase.com) project.
2. Run [`supabase/schema.sql`](supabase/schema.sql), then [`supabase/recovery.sql`](supabase/recovery.sql) and [`supabase/rename.sql`](supabase/rename.sql), in the SQL editor.
3. In Authentication, Providers, Email: turn off **Confirm email**.
4. Copy `.env.example` to `.env.local` and fill in the project URL and the public (anon / publishable) key.
5. Install and start:

```bash
npm install
npm run dev
```

Other commands: `npm test`, `npm run check`, `npm run build`.

## Timer notifications (optional)

Timers always ring inside the app. To also wake a locked phone, the server sends a push notification when a
timer ends. One-time setup, in a terminal at the project root:

1. Generate a VAPID key pair (`npx web-push generate-vapid-keys`) and a random `CRON_SECRET`.
2. Run [`supabase/push.sql`](supabase/push.sql) in the SQL editor.
3. Deploy the function and give it its secrets (`VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, `CRON_SECRET`):

```bash
supabase functions deploy send-timers --no-verify-jwt --project-ref <project-ref>
supabase secrets set --env-file supabase/push-secrets.local --project-ref <project-ref>
```

4. Fill the two placeholders in [`supabase/push-cron.sql`](supabase/push-cron.sql) and run it (it calls the function every 30 seconds, only when a timer is due).
5. Put the public key in `app.config.json` as `vapidPublicKey` (or set `VITE_VAPID_PUBLIC_KEY` on your host).

On iPhone the app must be added to the Home Screen (iOS 16.4 or later). Without this setup nothing breaks:
timers simply ring in the app.

## Renaming the app

The name lives in [`app.config.json`](app.config.json). Change it there: the page title, splash screen, install
name and every screen update on the next build.

## Project layout

```
src/lib/        offline store, sync outbox, auth, parsing, i18n (unit tested)
src/views/      screens: home, recipe, editor, cooking mode, profile, onboarding, login
src/components/ shared UI pieces
supabase/       SQL to run once in your Supabase project
```

## Notes

Usernames are mapped to an internal address (`<username>@recipes.invalid`) for Supabase Auth, so there is no
email recovery. Instead each account gets a recovery code at sign-up (shown once, stored only as a bcrypt hash).
A wrong code is limited to 5 tries per 15 minutes.

## Roadmap

Next up: hands-free voice commands in cooking mode and a recipe assistant. See [ROADMAP.md](ROADMAP.md).

## License

[MIT](LICENSE)
