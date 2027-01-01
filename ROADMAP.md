# Roadmap

Planned work after 1.1.0. Each version ships on its own and is listed in the [changelog](CHANGELOG.md) when released.

## 1.2: Hands-free cooking mode

Say "next", "suivant" or "passer" to move to the next step with dirty hands.

- Opt-in: a microphone button at the top right of cooking mode turns listening on and off, with a visible indicator while it listens. It never starts by itself.
- Uses the browser's built-in speech recognition (Web Speech API), set to the app language.
- Commands (FR and EN): next, previous, repeat the step, open the ingredient list.
- Restarts listening automatically after the browser's silence timeout, as long as the button stays on.
- Limits to document: needs a network connection on most browsers, and support inside an installed iOS app has to be tested on a real device. Touch gestures keep working in every case.

## 1.3: Recipe assistant

A chat that answers only about the user's own recipes and about cooking questions tied to them.

Examples:
- "Give me my Shabbat recipe." / "What do I have with chicken?"
- "I have no milk, what can I use instead in this cake?"
- "Scale this recipe for 10 people."

Design notes:
- The model is called from a server function (a Supabase Edge Function), never from the browser, so the API key stays secret and usage can be rate limited per user.
- Recipes are read with the signed-in user's own session, so database row-level security guarantees the assistant only sees that user's recipes.
- Retrieval first: search the user's recipes by title, category and ingredients, then send only the relevant ones to the model.
- A system prompt keeps answers within the app's scope (recipes and cooking) and in the user's language.
- Needs a connection: when offline, the chat explains that it is unavailable and the rest of the app keeps working.
- Tests: retrieval and prompt building as pure functions with unit tests; a few fixed questions as a quick manual check.

## Later ideas

- Pick the timer alarm sound (today a synthesised bell, see `src/lib/alarm.ts`).
- Share a recipe with another account.
- Shopping list built from selected recipes.
- Import a recipe from a web page link.
