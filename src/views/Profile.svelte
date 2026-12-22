<script lang="ts">
  import {
    changePassword,
    changeUsername,
    createRecoveryCode,
    pendingRecoveryCode,
    session,
    signOut,
    usernameFromEmail,
  } from '../lib/auth'
  import About from './About.svelte'
  import Segmented from '../components/Segmented.svelte'
  import Sheet from '../components/Sheet.svelte'
  import { ask } from '../lib/dialog'
  import { lang, tr, type Lang } from '../lib/i18n'
  import { theme, type ThemePref } from '../lib/theme'

  const username = $derived(usernameFromEmail($session?.user.email))

  let newName = $state('')
  let namePassword = $state('')
  let nameError = $state('')
  let nameDone = $state(false)

  let oldPassword = $state('')
  let newPassword = $state('')
  let confirm = $state('')
  let passError = $state('')
  let passDone = $state(false)

  let busy = $state(false)

  let language = $state<Lang>('fr')
  let appearance = $state<ThemePref>('system')
  let aboutOpen = $state(false)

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

  function errorKey(e: unknown, fallback = 'genericError'): string {
    const text = e instanceof Error ? e.message : ''
    return ['wrongOldPassword', 'usernameTaken', 'invalidUsername'].includes(text) ? text : fallback
  }

  async function renameSubmit(event: SubmitEvent) {
    event.preventDefault()
    nameError = ''
    nameDone = false
    busy = true
    try {
      await changeUsername(username, newName, namePassword)
      nameDone = true
      newName = namePassword = ''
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
    const ok = await ask({
      title: $tr('regenerateTitle'),
      message: $tr('regenerateHint'),
      confirmLabel: $tr('generate'),
      cancelLabel: $tr('cancel'),
    })
    if (!ok) return
    try {
      pendingRecoveryCode.set(await createRecoveryCode())
    } catch {
      passError = 'genericError'
    }
  }
</script>

<div class="profile">
  <div class="who">
    <span class="avatar">{username.slice(0, 1).toUpperCase()}</span>
    <div>
      <small>{$tr('yourUsername')}</small>
      <h1>{username}</h1>
    </div>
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

  <form onsubmit={renameSubmit}>
    <h2>{$tr('usernameTitle')}</h2>
    <label class="field">{$tr('newUsername')}
      <input bind:value={newName} autocomplete="off" autocapitalize="none" spellcheck="false" required />
    </label>
    <label class="field">{$tr('currentPassword')}
      <input type="password" bind:value={namePassword} autocomplete="current-password" required />
    </label>
    {#if nameError}<p class="error" role="alert">{$tr(nameError)}</p>{/if}
    {#if nameDone}<p class="ok" role="status">{$tr('usernameChanged')}</p>{/if}
    <button class="btn" disabled={busy}>{$tr('save')}</button>
  </form>

  <form onsubmit={passwordSubmit}>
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
    {#if passError}<p class="error" role="alert">{$tr(passError)}</p>{/if}
    {#if passDone}<p class="ok" role="status">{$tr('passwordChanged')}</p>{/if}
    <button class="btn" disabled={busy}>{$tr('save')}</button>
  </form>

  <section>
    <h2>{$tr('codeLabel')}</h2>
    <p class="help">{$tr('recoveryHelp')}</p>
    <button class="btn ghost" onclick={regenerate}>{$tr('regenerate')}</button>
  </section>

  <button class="row" onclick={() => (aboutOpen = true)}>
    {$tr('about')} <span>›</span>
  </button>

  <button class="btn ghost out" onclick={signOut}>{$tr('signOut')}</button>
</div>

<Sheet bind:open={aboutOpen} title={$tr('about')}>
  <About />
</Sheet>

<style>
  .profile {
    display: grid;
    gap: 1.8rem;
    max-width: 440px;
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
  form,
  section {
    display: grid;
    gap: 0.9rem;
    padding-top: 1.4rem;
    border-top: 1px solid var(--line);
  }
  h2 {
    margin: 0;
    font-size: 1.2rem;
  }
  .label {
    margin: 0.3rem 0 -0.4rem;
    color: var(--muted);
    font-size: 0.85rem;
  }
  .row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem 0 0;
    border: 0;
    border-top: 1px solid var(--line);
    background: none;
    color: var(--ink);
    font-size: 1rem;
    text-align: left;
  }
  .row span {
    color: var(--muted);
    font-size: 1.3rem;
  }
  .help {
    margin: 0;
    color: var(--muted);
    font-size: 0.9rem;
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
