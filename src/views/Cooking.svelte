<script lang="ts">
  import { onMount } from 'svelte'
  import { tr } from '../lib/i18n'
  import { go } from '../lib/route'
  import { scaleLine } from '../lib/scale'
  import { allRecipes } from '../lib/store'
  import { keepAwake } from '../lib/wakelock'

  let { id, servings }: { id: string; servings?: number } = $props()
  const recipe = $derived($allRecipes.find((r) => r.id === id && !r.deleted))
  let index = $state(0)
  let drawer = $state(false)

  onMount(() => {
    let release = () => {}
    keepAwake().then((r) => (release = r))
    return () => release()
  })

  const total = $derived(recipe?.steps.length ?? 0)
  const last = $derived(index >= total - 1)
</script>

{#if recipe}
  <div class="cook">
    <header>
      <button class="x" onclick={() => go(`#/r/${id}`)} aria-label={$tr('close')}>✕</button>
      <span>{$tr('stepOf', { n: Math.min(index + 1, Math.max(total, 1)), total: Math.max(total, 1) })}</span>
      <button class="link" onclick={() => (drawer = !drawer)}>{$tr('showIngredients')}</button>
    </header>

    {#if drawer}
      <ul class="drawer">
        {#each recipe.ingredients as line, i (i)}<li>{scaleLine(line, recipe.servings, servings ?? recipe.servings)}</li>{/each}
      </ul>
    {/if}

    <p class="step">{recipe.steps[index] ?? recipe.title}</p>

    <footer>
      <button class="btn ghost" disabled={index === 0} onclick={() => index--}>{$tr('previous')}</button>
      <button class="btn" onclick={() => (last ? go(`#/r/${id}`) : index++)}>
        {last ? $tr('finish') : $tr('next')}
      </button>
    </footer>
  </div>
{/if}

<style>
  .cook {
    position: fixed;
    inset: 0;
    background: var(--ink);
    color: var(--cream);
    display: flex;
    flex-direction: column;
    padding: 1rem 1.25rem;
    z-index: 10;
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #cdbfb4;
  }
  .x,
  .link {
    border: 0;
    background: none;
    color: inherit;
    font-size: 1rem;
  }
  .link {
    text-decoration: underline;
  }
  .drawer {
    background: #3a2d29;
    border-radius: var(--radius);
    padding: 1rem 1.5rem;
    margin: 0.8rem 0 0;
    display: grid;
    gap: 0.3rem;
    max-height: 35vh;
    overflow: auto;
  }
  .step {
    flex: 1;
    display: flex;
    align-items: center;
    font-family: var(--font-serif);
    font-size: clamp(1.6rem, 6vw, 2.6rem);
    line-height: 1.3;
    margin: 0;
  }
  footer {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.75rem;
    padding-bottom: 0.5rem;
  }
  footer .btn {
    padding: 1.1rem;
    font-size: 1.1rem;
  }
  footer .ghost {
    color: var(--cream);
    border-color: #5a4a44;
  }
</style>
