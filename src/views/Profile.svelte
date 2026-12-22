<script lang="ts">
  import { changePassword, createRecoveryCode, pendingRecoveryCode, session, signOut, usernameFromEmail } from '../lib/auth'
  import { ask } from '../lib/dialog'
  import { tr } from '../lib/i18n'

  const username = $derived(usernameFromEmail($session?.user.email))
  let oldPassword = $state('')
  let newPassword = $state('')
  let confirm = $state('')
  let error = $state('')
  let done = $state(false)
  let busy = $state(false)

  async function regenerate() {
    const ok = await ask({
      title: $tr('regenerateTitle'),
      message: $tr('regenerateHint'),
      confirmLabel: $tr('regenerate'),
      cancelLabel: $tr('cancel'),
    })
    if (!ok) return
    try {
      pendingRecoveryCode.set(await createRecoveryCode())
    } catch {
      error = 'genericError'
    }
  }

  async function submit(event: SubmitEvent) {
    event.preventDefault()
    error = ''
    done = false
    if (newPassword.length < 6) return void (error = 'passwordTooShort')
    if (newPassword !== confirm) return void (error = 'passwordsDiffer')
    busy = true
    try {
      await changePassword(username, oldPassword, newPassword)
      done = true
      oldPassword = newPassword = confirm = ''
    } catch (e) {
      error = e instanceof Error && e.message === 'wrongOldPassword' ? 'wrongOldPassword' : 'genericError'
    } finally {
      busy = false
    }
  }
</script>

<div class="profile">
  <a class="back" href="#/">← {$tr('back')}</a>

  <div class="who">
    <span class="avatar">{username.slice(0, 1).toUpperCase()}</span>
    <div>
      <small>{$tr('yourUsername')}</small>
      <h1>{username}</h1>
    </div>
  </div>

  <nav class="links">
    <a href="#/settings">{$tr('settings')} <span>›</span></a>
    <a href="#/about">{$tr('about')} <span>›</span></a>
  </nav>

  <form onsubmit={submit}>
    <h2>{$tr('changePassword')}</h2>
    <label class="field">{$tr('oldPassword')}
      <input type="password" bind:value={oldPassword} autocomplete="current-password" required />
    </label>
    <label class="field">{$tr('newPassword')}
      <input type="password" bind:value={newPassword} autocomplete="new-password" required />
    </label>
    <label class="field">{$tr('confirmPassword')}
      <input type="password" bind:value={confirm} autocomplete="new-password" required />
    </label>
    {#if error}<p class="error" role="alert">{$tr(error)}</p>{/if}
    {#if done}<p class="ok" role="status">{$tr('passwordChanged')}</p>{/if}
    <button class="btn" disabled={busy}>{$tr('save')}</button>
  </form>

  <section class="recovery">
    <h2>{$tr('codeLabel')}</h2>
    <p>{$tr('recoveryHelp')}</p>
    <button class="btn ghost" onclick={regenerate}>{$tr('regenerate')}</button>
  </section>

  <button class="btn ghost" onclick={signOut}>{$tr('signOut')}</button>
</div>

<style>
  .profile {
    display: grid;
    gap: 1.5rem;
    max-width: 420px;
  }
  .back {
    color: var(--muted);
    text-decoration: none;
  }
  .who {
    display: flex;
    align-items: center;
    gap: 1rem;
  }
  .avatar {
    width: 3.6rem;
    height: 3.6rem;
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
    display: grid;
    place-items: center;
    font-family: var(--font-serif);
    font-size: 1.6rem;
  }
  small {
    color: var(--muted);
  }
  h1 {
    margin: 0;
    font-size: 1.6rem;
  }
  form {
    display: grid;
    gap: 0.9rem;
  }
  h2 {
    margin: 0;
    font-size: 1.2rem;
  }
  .recovery p {
    margin: 0.3rem 0 0.8rem;
    color: var(--muted);
    font-size: 0.9rem;
  }
  .links {
    display: grid;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper);
    overflow: hidden;
  }
  .links a {
    display: flex;
    justify-content: space-between;
    padding: 0.9rem 1rem;
    color: var(--ink);
    text-decoration: none;
  }
  .links a + a {
    border-top: 1px solid var(--line);
  }
  .links span {
    color: var(--muted);
  }
  .error {
    margin: 0;
    color: var(--tomato-dark);
  }
  .ok {
    margin: 0;
    color: #2e7d32;
  }
</style>
