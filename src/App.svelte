<script lang="ts">
  import { session, signOut } from './lib/auth'
  import { lang, tr } from './lib/i18n'
  import { route } from './lib/route'
  import { pendingCount, startStore, status, stopStore } from './lib/store'
  import Cooking from './views/Cooking.svelte'
  import Editor from './views/Editor.svelte'
  import Home from './views/Home.svelte'
  import Login from './views/Login.svelte'
  import Recipe from './views/Recipe.svelte'

  const userId = $derived($session?.user.id ?? null)

  $effect(() => {
    if (userId) void startStore(userId)
    else stopStore()
  })

  const syncLabel = $derived(
    $status === 'offline'
      ? $tr('offline')
      : $status === 'syncing'
        ? $tr('syncing')
        : $status === 'error'
          ? $tr('syncError')
          : $pendingCount > 0
            ? $tr('pending', { n: $pendingCount })
            : $tr('synced'),
  )
</script>

<main>
  <header>
    <a class="brand" href="#/"><h1>{$tr('appName')}</h1></a>
    <div class="tools">
      {#if userId}<span class="sync" data-state={$status}>{syncLabel}</span>{/if}
      <div class="langs" role="group" aria-label="Language">
        <button class={$lang === 'fr' ? 'active' : ''} onclick={() => lang.set('fr')}>FR</button>
        <button class={$lang === 'en' ? 'active' : ''} onclick={() => lang.set('en')}>EN</button>
      </div>
      {#if userId}<button class="out" onclick={signOut}>{$tr('signOut')}</button>{/if}
    </div>
  </header>

  {#if $session === undefined}
    <p>{$tr('loading')}</p>
  {:else if $session === null}
    <p class="tagline">{$tr('tagline')}</p>
    <Login />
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
    font-size: 0.75rem;
    color: var(--muted);
  }
  .sync[data-state='offline'],
  .sync[data-state='error'] {
    color: var(--tomato);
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
  .out {
    border: 0;
    background: none;
    color: var(--muted);
    font-size: 0.8rem;
    text-decoration: underline;
  }
</style>
