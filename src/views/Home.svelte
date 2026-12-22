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

<a class="btn fab" href="#/new">+ {$tr('newRecipe')}</a>

<style>
  .stack {
    display: grid;
    gap: 1rem;
    padding-bottom: 5rem;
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
  .fab {
    position: fixed;
    right: 1.25rem;
    bottom: 1.25rem;
    text-decoration: none;
    box-shadow: 0 6px 18px rgb(179 38 30 / 0.35);
    padding: 0.9rem 1.3rem;
  }
</style>
