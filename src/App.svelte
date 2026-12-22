<script lang="ts">
  import { session, signOut } from './lib/auth'
  import { lang, tr } from './lib/i18n'
  import Login from './views/Login.svelte'
</script>

<main>
  <header>
    <h1>{$tr('appName')}</h1>
    <div class="langs" role="group" aria-label="Language">
      <button class={$lang === 'fr' ? 'active' : ''} onclick={() => lang.set('fr')}>FR</button>
      <button class={$lang === 'en' ? 'active' : ''} onclick={() => lang.set('en')}>EN</button>
    </div>
  </header>
  <p class="tagline">{$tr('tagline')}</p>
  {#if $session === undefined}
    <p>{$tr('loading')}</p>
  {:else if $session === null}
    <Login />
  {:else}
    <button class="out" onclick={signOut}>{$tr('signOut')}</button>
  {/if}
</main>

<style>
  main {
    max-width: 720px;
    margin: 0 auto;
    padding: 2rem 1.25rem;
  }
  header {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  h1 {
    margin: 0;
    font-size: 2.2rem;
    color: var(--tomato);
  }
  .tagline {
    color: var(--muted);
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
    padding: 0.35rem 0.8rem;
    color: var(--muted);
  }
  .langs button.active {
    background: var(--tomato);
    color: #fff;
  }
</style>
