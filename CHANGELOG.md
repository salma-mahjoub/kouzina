# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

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
