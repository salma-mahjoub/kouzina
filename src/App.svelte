<script lang="ts">
  import Dialog from './components/Dialog.svelte'
  import { pendingRecoveryCode, session, usernameFromEmail } from './lib/auth'
  import { lang, tr } from './lib/i18n'
  import { route } from './lib/route'
  import { pendingCount, startStore, status, stopStore } from './lib/store'
  import Cooking from './views/Cooking.svelte'
  import Editor from './views/Editor.svelte'
  import Home from './views/Home.svelte'
  import Login from './views/Login.svelte'
  import Profile from './views/Profile.svelte'
  import Recipe from './views/Recipe.svelte'
  import RecoveryCode from './views/RecoveryCode.svelte'

  const userId = $derived($session?.user.id ?? null)

  $effect(() => {
    if (userId) void startStore(userId)
    else stopStore()
  })

  const syncState = $derived(
    $status === 'offline' || $status === 'error' ? $status : $status === 'syncing' || $pendingCount > 0 ? 'busy' : 'ok',
  )
  const syncLabel = $derived(
    $status === 'offline'
      ? $tr('offline')
      : $status === 'error'
        ? $tr('syncError')
        : $status === 'syncing'
          ? $tr('syncing')
          : $pendingCount > 0
            ? $tr('pending', { n: $pendingCount })
            : $tr('synced'),
  )
</script>

<main>
  <header>
    <a class="brand" href="#/"><h1>{$tr('appName')}</h1></a>
    <div class="tools">
      {#if userId}<span class="sync" data-state={syncState} title={syncLabel} role="img" aria-label={syncLabel}></span>{/if}
      <div class="langs" role="group" aria-label="Language">
        <button class={$lang === 'fr' ? 'active' : ''} onclick={() => lang.set('fr')}>FR</button>
        <button class={$lang === 'en' ? 'active' : ''} onclick={() => lang.set('en')}>EN</button>
      </div>
      {#if userId}
        <a class="avatar" href="#/profile" aria-label={$tr('profile')}>
          {usernameFromEmail($session?.user.email).slice(0, 1).toUpperCase()}
        </a>
      {/if}
    </div>
  </header>

  {#if $session === undefined}
    <p>{$tr('loading')}</p>
  {:else if $session === null}
    <p class="tagline">{$tr('tagline')}</p>
    <Login />
  {:else if $pendingRecoveryCode}
    <RecoveryCode />
  {:else if $route.name === 'profile'}
    <Profile />
  {:else if $route.name === 'new'}
    <Editor />
  {:else if $route.name === 'edit'}
    {#key $route.id}<Editor id={$route.id} />{/key}
  {:else if $route.name === 'recipe'}
    <Recipe id={$route.id} />
  {:else if $route.name === 'cook'}
    <Cooking id={$route.id} servings={$route.servings} />
  {:else}
    <Home />
  {/if}
</main>
<Dialog />

<style>
  main {
    max-width: 720px;
    margin: 0 auto;
    padding: 1.25rem;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    margin-bottom: 1.25rem;
  }
  .brand {
    text-decoration: none;
  }
  h1 {
    margin: 0;
    font-size: 1.9rem;
    color: var(--tomato);
  }
  .tagline {
    color: var(--muted);
    text-align: center;
  }
  .tools {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .sync {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: #3a9d5d;
    transition: background 0.3s;
  }
  .sync[data-state='busy'] {
    background: #e0a23a;
    animation: pulse 1.2s ease-in-out infinite;
  }
  .sync[data-state='offline'],
  .sync[data-state='error'] {
    background: var(--tomato);
  }
  @keyframes pulse {
    50% {
      transform: scale(1.5);
      opacity: 0.6;
    }
  }
  .langs {
    display: flex;
    border: 1px solid var(--line);
    border-radius: 999px;
    overflow: hidden;
  }
  .langs button {
    border: 0;
    background: transparent;
    padding: 0.3rem 0.7rem;
    color: var(--muted);
  }
  .langs button.active {
    background: var(--tomato);
    color: #fff;
  }
  .avatar {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: var(--ink);
    color: var(--cream);
    display: grid;
    place-items: center;
    text-decoration: none;
    font-family: var(--font-serif);
    font-size: 1rem;
  }
</style>
