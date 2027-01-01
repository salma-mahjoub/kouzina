# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [1.2.1] - 2027-01-01

### Changed
- Timer notifications repeat every 30 seconds (up to 6 times) until you open the app, because a web notification can only play one short sound. Upgrade: add the `repeats` column (see `supabase/push.sql`) and redeploy the `send-timers` function.

### Fixed
- `supabase/push-cron.sql` documents that its two placeholders must be replaced before running.

## [1.2.0] - 2027-01-01

### Added
- Timer notifications: a running timer wakes the phone with a notification when it ends, even with the app closed and the screen locked, on Android and on iPhone (installed app). Tapping the notification opens the recipe in cooking mode.
- Optional server setup for it: `supabase/push.sql`, `supabase/push-cron.sql` and the `send-timers` function (see the README). Without it, timers ring in the app as before.

## [1.1.1] - 2027-01-01

### Changed
- Timers now live outside the cooking screen: they keep running when you leave it, open another recipe or close the app, and the bell rings wherever you are. A small pill shows the next timer to finish and takes you back to its step.
- Several timers can run at once across different recipes (dough resting while you prepare the cream).
- Cooking mode remembers your step for each recipe, and the recipe page offers "Resume" instead of "Cook".
- Swiping to the next step works from anywhere on the screen, including over the timer buttons, so a timer can be skipped without answering it.

## [1.1.0] - 2027-01-01

### Added
- Drag to reorder ingredients and steps (grip handle, or arrow keys while it is focused).
- Optional section titles inside the ingredients (for example "Dough", "Ganache"), also detected when pasting a recipe.
- Cooking mode timers: a step that mentions a duration offers a one-tap timer; cooking steps without one offer to set a time. Several timers can run at once, and a bell rings when one ends.
- Themed artwork for recipes without a photo: sweet, savory and neutral drawings on a red background.

### Changed
- New recipe page: the paste box is the first thing on the page, followed by the photo, and the form is cleaner (no add buttons, a blank line is always ready at the end of each list).
- A cross replaces the back button on the new and edit pages, and asks before discarding changes. The recipe page has no back button.
- Edit and delete are now fine icon buttons.
- "Cook" is hidden for recipes without steps.

## [1.0.0] - 2026-12-22

First release.

### Added
- Offline-first recipe keeper: recipes are cached locally, queued while offline and synced to Supabase when the connection returns.
- Username and password sign-in with no email, plus a one-time recovery code to reset a forgotten password.
- Recipes with ingredients, steps, notes, source link and an optional compressed photo. The form checks a title, at least one ingredient and a valid source link before saving (steps and notes stay optional).
- Sweet and Savory categories, custom categories, search and category filter.
- Paste import that sorts text from chatbots or social posts into ingredients and steps.
- Portion scaling for ingredient quantities.
- Cooking mode with swipe navigation, floating kitchen illustrations, a tick-off ingredient sheet, screen wake lock, and a landscape layout on phones.
- Profile with username and password changes, recovery code regeneration, language (French, English) and theme (system, light, dark).
- Installable PWA with an animated splash screen.
- First-launch welcome flow: language choice, then a short three-page introduction.
- Responsive layouts: sidebar (collapsible) on desktop, floating tab bar on mobile.
