<script lang="ts">
  import { resetPasswordWithCode, signIn, signUp } from '../lib/auth'
  import { lang, tr } from '../lib/i18n'
  import { formatRecoveryCode } from '../lib/recovery'

  let mode = $state<'signIn' | 'signUp' | 'reset'>('signIn')
  let code = $state('')
  let username = $state('')
  let password = $state('')
  let error = $state('')
  let busy = $state(false)

  function messageFor(e: unknown): string {
    const text = e instanceof Error ? e.message : ''
    if (text === 'invalidUsername' || text === 'confirmationRequired' || text === 'invalidRecovery') return text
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
      if (mode === 'reset') await resetPasswordWithCode(username, code, password)
      else await (mode === 'signIn' ? signIn : signUp)(username, password)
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
  {#if mode === 'reset'}
    <label>
      {$tr('codeLabel')}
      <input
        value={code}
        oninput={(e) => (code = formatRecoveryCode(e.currentTarget.value))}
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        placeholder="XXXX-XXXX-XXXX-XXXX"
        required
      />
    </label>
  {/if}
  <label>
    {$tr(mode === 'reset' ? 'newPassword' : 'password')}
    <input
      type="password"
      bind:value={password}
      autocomplete={mode === 'signIn' ? 'current-password' : 'new-password'}
      required
    />
  </label>
  {#if error}<p class="error" role="alert">{$tr(error)}</p>{/if}
  <button class="primary" disabled={busy}>{$tr(mode === 'reset' ? 'resetAction' : mode)}</button>
  {#if mode === 'reset'}
    <p class="switch">
      <button type="button" class="link" onclick={() => (mode = 'signIn')}>{$tr('backToLogin')}</button>
    </p>
  {:else}
    {#if mode === 'signIn'}
      <p class="switch">
        <button type="button" class="link" onclick={() => (mode = 'reset')}>{$tr('forgotPassword')}</button>
      </p>
    {/if}
    <p class="switch">
      {$tr(mode === 'signIn' ? 'noAccount' : 'haveAccount')}
      <button type="button" class="link" onclick={() => (mode = mode === 'signIn' ? 'signUp' : 'signIn')}>
        {$tr(mode === 'signIn' ? 'signUp' : 'signIn')}
      </button>
    </p>
  {/if}
  <div class="langs" role="group" aria-label="Language">
    <button type="button" class={$lang === 'fr' ? 'on' : ''} onclick={() => lang.set('fr')}>Français</button>
    <button type="button" class={$lang === 'en' ? 'on' : ''} onclick={() => lang.set('en')}>English</button>
  </div>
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
  .langs {
    display: flex;
    justify-content: center;
    gap: 0.4rem;
  }
  .langs button {
    border: 0;
    background: none;
    color: var(--muted);
    padding: 0.2rem 0.6rem;
    border-radius: 999px;
  }
  .langs .on {
    background: var(--tomato);
    color: #fff;
  }
  .error {
    margin: 0;
    color: var(--tomato-dark);
    font-size: 0.9rem;
  }
</style>
