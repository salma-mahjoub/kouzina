<script lang="ts">
  import CategoryChips from '../components/CategoryChips.svelte'
  import RecipeCard from '../components/RecipeCard.svelte'
  import { normalize } from '../lib/categories'
  import { tr } from '../lib/i18n'
  import { recipes } from '../lib/store'

  let query = $state('')
  let category = $state<string | null>(null)

  const shown = $derived.by(() => {
    const q = normalize(query.trim())
    return $recipes.filter(
      (r) =>
        (category === null || r.category_id === category) &&
        (!q || normalize(r.title + ' ' + r.ingredients.join(' ')).includes(q)),
    )
  })
</script>

<div class="stack">
  <h1 class="title">{$tr('myRecipes')}</h1>
  <input class="search" type="search" bind:value={query} placeholder={$tr('search')} aria-label={$tr('search')} />
  <CategoryChips bind:selected={category} />

  {#if $recipes.length === 0}
    <div class="empty">
      <h2>{$tr('noRecipes')}</h2>
      <p>{$tr('noRecipesHint')}</p>
    </div>
  {:else if shown.length === 0}
    <p class="empty">{$tr('noResults')}</p>
  {:else}
    <div class="list">
      {#each shown as recipe (recipe.id)}<RecipeCard {recipe} />{/each}
    </div>
  {/if}
</div>


<style>
  .stack {
    display: grid;
    gap: 1rem;
    padding-bottom: 1rem;
  }
  .search {
    font: inherit;
    padding: 0.8rem 1rem;
    border: 1px solid var(--line);
    border-radius: var(--radius);
    background: var(--paper);
    color: var(--ink);
  }
  .search:focus {
    outline: 2px solid var(--tomato);
    outline-offset: 1px;
  }
  .list {
    display: grid;
    gap: 0.6rem;
  }
  .empty {
    text-align: center;
    color: var(--muted);
    padding: 2.5rem 0;
  }
  .empty h2 {
    color: var(--ink);
    margin-bottom: 0.3rem;
  }
  .title {
    display: none;
    margin: 0;
    font-size: 2rem;
  }
  @media (min-width: 900px) {
    .title {
      display: block;
    }
    .list {
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 1rem;
    }
    .search {
      max-width: 420px;
    }
  }
</style>
