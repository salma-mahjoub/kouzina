<script lang="ts">
  import Dialog from './components/Dialog.svelte'
  import TimerHost from './components/TimerHost.svelte'
  import Icon from './components/Icon.svelte'
  import Logo from './components/Logo.svelte'
  import { prepareAlarm } from './lib/alarm'
  import { pendingRecoveryCode, session, usernameFromEmail } from './lib/auth'
  import { resetCooking, startTimerEngine } from './lib/cooking'
  import { startPushSync } from './lib/push'
  import { tr } from './lib/i18n'
  import { onboarded } from './lib/onboarding'
  import { route } from './lib/route'
  import { pendingCount, startStore, status, stopStore } from './lib/store'
  import Cooking from './views/Cooking.svelte'
  import Editor from './views/Editor.svelte'
  import Home from './views/Home.svelte'
  import Login from './views/Login.svelte'
  import Onboarding from './views/Onboarding.svelte'
  import Profile from './views/Profile.svelte'
  import Recipe from './views/Recipe.svelte'
  import RecoveryCode from './views/RecoveryCode.svelte'

  // Timers keep counting on every screen, and ring wherever you are in the app.
  $effect(() => startTimerEngine())
  // ...and wake the phone through a notification when the app is closed.
  $effect(() => startPushSync())
  // Browsers only allow sound after a tap: unlock it on the first one, so a timer can ring later.
  $effect(() => {
    window.addEventListener('pointerdown', prepareAlarm, { once: true })
    return () => window.removeEventListener('pointerdown', prepareAlarm)
  })
  $effect(() => {
    if ($session === null) resetCooking()
  })

  let collapsed = $state(typeof localStorage !== 'undefined' && localStorage.getItem('recipes.sidebar') === 'collapsed')
  $effect(() => {
    localStorage.setItem('recipes.sidebar', collapsed ? 'collapsed' : 'open')
  })

  // Like a rail: clicking any empty part of the sidebar folds or unfolds it.
  function railClick(event: MouseEvent) {
    if ((event.target as HTMLElement).closest('a, button')) return
    collapsed = !collapsed
  }

  const userId = $derived($session?.user.id ?? null)
  const username = $derived(usernameFromEmail($session?.user.email))
  const name = $derived($route.name)
  const editing = $derived(name === 'new' || name === 'edit' || name === 'cook')
  const section = $derived(name === 'profile' ? 'profile' : name === 'new' ? 'new' : 'home')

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

<svelte:window
  onkeydown={(e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
      e.preventDefault()
      collapsed = !collapsed
    }
  }}
/>

<div class={$session === null ? 'shell signed-out' : collapsed ? 'shell collapsed' : 'shell'}>
  {#if userId && !$pendingRecoveryCode}
    <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
    <aside class="side" onclick={railClick} style:cursor={collapsed ? 'e-resize' : 'w-resize'}>
      <a class="brand" href="#/"><Logo size={30} stroke={1.7} /><span>{$tr('appName')}</span></a>
      <a class="new" href="#/new" title={$tr('newRecipe')}><Icon name="plus" size={18} /> <span class="lbl">{$tr('newRecipe')}</span></a>
      <nav>
        <a class={section === 'home' ? 'on' : ''} href="#/" title={$tr('myRecipes')}><Icon name="recipes" size={20} /> <span class="lbl">{$tr('myRecipes')}</span></a>
      </nav>
      <a class={name === 'profile' ? 'me on' : 'me'} href="#/profile" title={$tr('profile')}>
        <span class="avatar">{username.slice(0, 1).toUpperCase()}</span>
        <span class="who">{username}</span>
        <span class="sync" data-state={syncState} title={syncLabel} role="img" aria-label={syncLabel}></span>
      </a>
    </aside>
  {/if}

  <main class={$session === null ? 'bare' : editing ? 'editing' : ''}>
    {#if userId && !$pendingRecoveryCode}
      <header class="top">
        <a class="brand" href="#/"><Logo size={26} stroke={1.7} /><span>{$tr('appName')}</span></a>
        <span class="sync" data-state={syncState} title={syncLabel} role="img" aria-label={syncLabel}></span>
      </header>
    {/if}

    <div class="content">
      {#if $session === undefined}
        <p>{$tr('loading')}</p>
      {:else if $session === null}
        {#if $onboarded}<Login />{:else}<Onboarding />{/if}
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
    </div>
  </main>

  {#if userId && !$pendingRecoveryCode && !editing}
    <nav class="tabs" aria-label="Navigation">
      <a class={section === 'home' ? 'on' : ''} href="#/"><Icon name="recipes" /><span>{$tr('recipes')}</span></a>
      <a class="plus" href="#/new" aria-label={$tr('newRecipe')}><Icon name="plus" size={26} /></a>
      <a class={section === 'profile' ? 'on' : ''} href="#/profile"><Icon name="user" /><span>{$tr('profile')}</span></a>
    </nav>
  {/if}
</div>

<Dialog />
<TimerHost />

<style>
  .shell {
    min-height: 100dvh;
  }

  /* ---------- shared ---------- */
  .brand {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    text-decoration: none;
    color: var(--tomato);
    font-family: var(--font-serif);
    font-weight: 600;
    font-size: 1.35rem;
  }
  .sync {
    width: 0.6rem;
    height: 0.6rem;
    border-radius: 50%;
    background: #3a9d5d;
    transition: background 0.3s;
    flex: none;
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
  .avatar {
    width: 2rem;
    height: 2rem;
    border-radius: 50%;
    background: var(--ink);
    color: var(--cream);
    display: grid;
    place-items: center;
    font-family: var(--font-serif);
    flex: none;
  }

  /* ---------- mobile: top bar + bottom tab bar ---------- */
  .side {
    display: none;
  }
  main {
    padding: 0 1.25rem 6.5rem;
  }
  main.editing {
    padding-bottom: 2rem;
  }
  main.bare {
    padding: 0;
  }
  .top {
    position: sticky;
    top: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 -1.25rem 1rem;
    padding: max(0.8rem, env(safe-area-inset-top)) 1.25rem 0.8rem;
    background: color-mix(in srgb, var(--cream) 85%, transparent);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
  }
  .tabs {
    position: fixed;
    left: 0.9rem;
    right: 0.9rem;
    bottom: max(0.8rem, env(safe-area-inset-bottom));
    z-index: 5;
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: 0.5rem;
    padding: 0.45rem 0.8rem;
    border-radius: 26px;
    background: color-mix(in srgb, var(--paper) 82%, transparent);
    border: 1px solid var(--line);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    box-shadow: 0 10px 30px rgb(0 0 0 / 0.12);
  }
  .tabs a {
    display: grid;
    justify-items: center;
    gap: 0.1rem;
    padding: 0.3rem;
    color: var(--muted);
    text-decoration: none;
    font-size: 0.66rem;
    white-space: nowrap;
    transition: color 0.2s;
  }
  .tabs a.on {
    color: var(--tomato);
  }
  .tabs .plus {
    width: 3.2rem;
    height: 3.2rem;
    border-radius: 50%;
    background: var(--tomato);
    color: #fff;
    place-items: center;
    box-shadow: 0 6px 16px rgb(179 38 30 / 0.4);
    transition: transform 0.25s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .tabs .plus:active {
    transform: scale(0.92);
  }

  /* ---------- desktop: sidebar + wide content ---------- */
  @media (min-width: 900px) {
    .shell {
      display: grid;
      grid-template-columns: 260px minmax(0, 1fr);
      transition: grid-template-columns 0.45s cubic-bezier(0.32, 0.72, 0, 1);
    }
    .shell.collapsed {
      grid-template-columns: 76px minmax(0, 1fr);
    }
    .shell.signed-out {
      grid-template-columns: minmax(0, 1fr);
    }
    .collapsed .side {
      padding-inline: 0.7rem;
    }
    .collapsed .brand span,
    .collapsed .lbl,
    .collapsed .who,
    .collapsed .me .sync {
      display: none;
    }
    .collapsed .new,
    .collapsed .side nav a,
    .collapsed .me {
      justify-content: center;
      padding-inline: 0;
    }
    .collapsed .side .brand {
      padding: 0;
    }
    .side {
      overflow: hidden;
    }
    .side a {
      cursor: pointer;
    }
    .top,
    .tabs {
      display: none;
    }
    .side {
      position: sticky;
      top: 0;
      height: 100dvh;
      display: flex;
      flex-direction: column;
      gap: 1.2rem;
      padding: 1.6rem 1.1rem;
      border-right: 1px solid var(--line);
      background: var(--paper);
    }
    .side .brand {
      padding: 0 0.6rem;
    }
    .new {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      padding: 0.8rem;
      border-radius: var(--radius);
      background: var(--tomato);
      color: #fff;
      text-decoration: none;
      font-weight: 600;
      transition: filter 0.2s;
    }
    .new:hover {
      filter: brightness(0.92);
    }
    .side nav {
      display: grid;
      gap: 0.2rem;
      flex: 1;
      align-content: start;
    }
    .side nav a,
    .me {
      display: flex;
      align-items: center;
      gap: 0.7rem;
      padding: 0.65rem 0.8rem;
      border-radius: 12px;
      color: var(--ink);
      text-decoration: none;
      transition: background 0.2s;
    }
    .side nav a:hover,
    .me:hover {
      background: var(--cream);
    }
    .side nav a.on,
    .me.on {
      background: var(--cream);
      color: var(--tomato);
      font-weight: 600;
    }
    .who {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    main {
      padding: 2.4rem 3rem 3rem;
    }
    main.editing {
      padding-bottom: 3rem;
    }
    main.bare {
      padding: 0;
    }
    main.bare .content {
      max-width: none;
    }
    .content {
      max-width: 1080px;
      margin-inline: auto;
    }
  }
</style>
