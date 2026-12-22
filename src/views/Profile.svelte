<script lang="ts">
  import Segmented from '../components/Segmented.svelte'
  import Sheet from '../components/Sheet.svelte'
  import {
    changePassword,
    changeUsername,
    createRecoveryCode,
    pendingRecoveryCode,
    session,
    signOut,
    usernameFromEmail,
  } from '../lib/auth'
  import { ask } from '../lib/dialog'
  import { lang, tr, type Lang } from '../lib/i18n'
  import { theme, type ThemePref } from '../lib/theme'
  import About from './About.svelte'

  const username = $derived(usernameFromEmail($session?.user.email))

  let language = $state<Lang>('fr')
  let appearance = $state<ThemePref>('system')
  $effect(() => {
    language = $lang
    appearance = $theme
  })
  $effect(() => {
    if (language !== $lang) lang.set(language)
  })
  $effect(() => {
    if (appearance !== $theme) theme.set(appearance)
  })

  let nameOpen = $state(false)
  let passwordOpen = $state(false)
  let recoveryOpen = $state(false)
  let aboutOpen = $state(false)

  let newName = $state('')
  let namePassword = $state('')
  let nameError = $state('')

  let oldPassword = $state('')
  let newPassword = $state('')
  let confirm = $state('')
  let passError = $state('')
  let passDone = $state(false)

  let recoveryError = $state('')
  let busy = $state(false)

  function errorKey(e: unknown): string {
    const text = e instanceof Error ? e.message : ''
    return ['wrongOldPassword', 'usernameTaken', 'invalidUsername'].includes(text) ? text : 'genericError'
  }

  async function renameSubmit(event: SubmitEvent) {
    event.preventDefault()
    nameError = ''
    busy = true
    try {
      await changeUsername(username, newName, namePassword)
      newName = namePassword = ''
      nameOpen = false
    } catch (e) {
      nameError = errorKey(e)
    } finally {
      busy = false
    }
  }

  async function passwordSubmit(event: SubmitEvent) {
    event.preventDefault()
    passError = ''
    passDone = false
    if (newPassword.length < 6) return void (passError = 'passwordTooShort')
    if (newPassword !== confirm) return void (passError = 'passwordsDiffer')
    busy = true
    try {
      await changePassword(username, oldPassword, newPassword)
      passDone = true
      oldPassword = newPassword = confirm = ''
    } catch (e) {
      passError = errorKey(e)
    } finally {
      busy = false
    }
  }

  async function regenerate() {
    recoveryError = ''
    const ok = await ask({
      title: $tr('regenerateTitle'),
      message: $tr('regenerateHint'),
      confirmLabel: $tr('generate'),
      cancelLabel: $tr('cancel'),
    })
    if (!ok) return
    try {
      pendingRecoveryCode.set(await createRecoveryCode())
      recoveryOpen = false
    } catch {
      recoveryError = 'genericError'
    }
  }
</script>

<div class="profile">
  <div class="who">
    <span class="avatar">{username.slice(0, 1).toUpperCase()}</span>
    <button class="name" onclick={() => (nameOpen = true)} aria-label={$tr('usernameTitle')}>
      <h1>{username}</h1>
      <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3zM13.5 7.5l3 3" />
      </svg>
    </button>
  </div>

  <section>
    <h2>{$tr('preferences')}</h2>
    <p class="label">{$tr('language')}</p>
    <Segmented
      bind:value={language}
      label={$tr('language')}
      options={[
        { value: 'fr', label: 'Français' },
        { value: 'en', label: 'English' },
      ]}
    />
    <p class="label">{$tr('appearance')}</p>
    <Segmented
      bind:value={appearance}
      label={$tr('appearance')}
      options={[
        { value: 'system', label: $tr('themeSystem') },
        { value: 'light', label: $tr('themeLight') },
        { value: 'dark', label: $tr('themeDark') },
      ]}
    />
  </section>

  <section>
    <h2>{$tr('account')}</h2>
    <div class="list">
      <button onclick={() => (passwordOpen = true)}>
        <span>{$tr('password')}</span><span class="value">••••••• <i>›</i></span>
      </button>
      <button onclick={() => (recoveryOpen = true)}>
        <span>{$tr('codeLabel')}</span><span class="value"><i>›</i></span>
      </button>
    </div>
  </section>

  <div class="list">
    <button onclick={() => (aboutOpen = true)}>
      <span>{$tr('about')}</span><span class="value"><i>›</i></span>
    </button>
  </div>

  <button class="btn ghost out" onclick={signOut}>{$tr('signOut')}</button>
</div>

<Sheet bind:open={nameOpen} title={$tr('usernameTitle')}>
  <form onsubmit={renameSubmit}>
    <label class="field">{$tr('newUsername')}
      <input bind:value={newName} autocomplete="off" autocapitalize="none" spellcheck="false" required />
    </label>
    <label class="field">{$tr('currentPassword')}
      <input type="password" bind:value={namePassword} autocomplete="current-password" required />
    </label>
    {#if nameError}<p class="error" role="alert">{$tr(nameError)}</p>{/if}
    <button class="btn" disabled={busy}>{$tr('save')}</button>
  </form>
</Sheet>

<Sheet bind:open={passwordOpen} title={$tr('changePassword')}>
  <form onsubmit={passwordSubmit}>
    <label class="field">{$tr('oldPassword')}
      <input type="password" bind:value={oldPassword} autocomplete="current-password" required />
    </label>
    <label class="field">{$tr('newPassword')}
      <input type="password" bind:value={newPassword} autocomplete="new-password" required />
    </label>
    <label class="field">{$tr('confirmPassword')}
      <input type="password" bind:value={confirm} autocomplete="new-password" required />
    </label>
    {#if passError}<p class="error" role="alert">{$tr(passError)}</p>{/if}
    {#if passDone}<p class="ok" role="status">{$tr('passwordChanged')}</p>{/if}
    <button class="btn" disabled={busy}>{$tr('save')}</button>
  </form>
</Sheet>

<Sheet bind:open={recoveryOpen} title={$tr('codeLabel')}>
  <div class="form">
    <p class="help">{$tr('recoveryHelp')}</p>
    {#if recoveryError}<p class="error" role="alert">{$tr(recoveryError)}</p>{/if}
    <button class="btn" onclick={regenerate}>{$tr('regenerate')}</button>
  </div>
</Sheet>

<Sheet bind:open={aboutOpen} title={$tr('about')}>
  <About />
</Sheet>

<style>
  .profile {
    display: grid;
    gap: 1.8rem;
    max-width: 520px;
    margin-inline: auto;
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
  .name {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.2rem 0.4rem;
    margin-left: -0.4rem;
    border: 0;
    border-radius: 10px;
    background: none;
    color: var(--ink);
    transition: background 0.2s;
  }
  .name:hover {
    background: var(--cream);
  }
  .name svg {
    color: var(--muted);
  }
  h1 {
    margin: 0;
    font-size: 1.6rem;
  }
  section {
    display: grid;
    gap: 0.8rem;
  }
  h2 {
    margin: 0;
    font-size: 1.1rem;
  }
  .label {
    margin: 0.2rem 0 -0.3rem;
    color: var(--muted);
    font-size: 0.85rem;
  }
  .list {
    display: grid;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper);
    overflow: hidden;
  }
  .list button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 1rem 1.1rem;
    border: 0;
    background: none;
    color: var(--ink);
    font-size: 1rem;
    text-align: left;
    transition: background 0.2s;
  }
  .list button:hover {
    background: var(--cream);
  }
  .list button + button {
    border-top: 1px solid var(--line);
  }
  .value {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--muted);
  }
  .value i {
    font-style: normal;
    font-size: 1.3rem;
  }
  form,
  .form {
    display: grid;
    gap: 0.9rem;
  }
  .help {
    margin: 0;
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
  .out {
    color: var(--tomato-dark);
  }
</style>
