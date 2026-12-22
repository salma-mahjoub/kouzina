<script lang="ts">
  import { signIn, signUp } from '../lib/auth'
  import { tr } from '../lib/i18n'

  let mode = $state<'signIn' | 'signUp'>('signIn')
  let username = $state('')
  let password = $state('')
  let error = $state('')
  let busy = $state(false)

  function messageFor(e: unknown): string {
    const text = e instanceof Error ? e.message : ''
    if (text === 'invalidUsername' || text === 'confirmationRequired') return text
    if (/invalid login/i.test(text)) return 'invalidCredentials'
    if (/already|registered/i.test(text)) return 'userExists'
    if (/password/i.test(text)) return 'passwordTooShort'
    return 'genericError'
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    error = ''
    if (password.length < 6) {
      error = 'passwordTooShort'
      return
    }
    busy = true
    try {
      await (mode === 'signIn' ? signIn : signUp)(username, password)
    } catch (e) {
      error = messageFor(e)
    } finally {
      busy = false
    }
  }
</script>

<form onsubmit={submit}>
  <label>
    {$tr('username')}
    <input bind:value={username} autocomplete="username" autocapitalize="none" spellcheck="false" required />
  </label>
  <label>
    {$tr('password')}
    <input
      type="password"
      bind:value={password}
      autocomplete={mode === 'signIn' ? 'current-password' : 'new-password'}
      required
    />
  </label>
  {#if error}<p class="error" role="alert">{$tr(error)}</p>{/if}
  <button class="primary" disabled={busy}>{$tr(mode)}</button>
  <p class="switch">
    {$tr(mode === 'signIn' ? 'noAccount' : 'haveAccount')}
    <button type="button" class="link" onclick={() => (mode = mode === 'signIn' ? 'signUp' : 'signIn')}>
      {$tr(mode === 'signIn' ? 'signUp' : 'signIn')}
    </button>
  </p>
</form>

<style>
  form {
    display: grid;
    gap: 1rem;
    max-width: 340px;
    margin: 3rem auto 0;
  }
  label {
    display: grid;
    gap: 0.35rem;
    font-size: 0.85rem;
    color: var(--muted);
  }
  input {
    font: inherit;
    padding: 0.75rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
  }
  input:focus {
    outline: 2px solid var(--tomato);
    outline-offset: 1px;
  }
  .primary {
    border: 0;
    border-radius: var(--radius);
    padding: 0.8rem;
    background: var(--tomato);
    color: #fff;
    font-weight: 600;
  }
  .primary:disabled {
    opacity: 0.6;
  }
  .link {
    border: 0;
    background: none;
    color: var(--tomato);
    text-decoration: underline;
    padding: 0;
  }
  .switch {
    text-align: center;
    color: var(--muted);
    font-size: 0.9rem;
  }
  .error {
    margin: 0;
    color: var(--tomato-dark);
    font-size: 0.9rem;
  }
</style>
