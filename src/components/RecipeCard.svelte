<script lang="ts">
  import { categoryLabel } from '../lib/categories'
  import { tr } from '../lib/i18n'
  import { categories } from '../lib/store'
  import type { Recipe } from '../lib/types'
  import Photo from './Photo.svelte'

  let { recipe }: { recipe: Recipe } = $props()
  const category = $derived($categories.find((c) => c.id === recipe.category_id))
</script>

<a class="card" href={`#/r/${recipe.id}`}>
  <div class="thumb"><Photo path={recipe.photo_path} /></div>
  <div class="text">
    <h3>{recipe.title}</h3>
    <p>
      {#if category}{categoryLabel(category, $tr)} · {/if}{$tr('servings', { n: recipe.servings })}
    </p>
  </div>
</a>

<style>
  .card {
    display: flex;
    gap: 0.9rem;
    align-items: center;
    padding: 0.7rem;
    background: var(--paper);
    border: 1px solid var(--line);
    border-radius: var(--radius);
    color: inherit;
    text-decoration: none;
  }
  .card:hover {
    border-color: var(--tomato);
  }
  .thumb {
    width: 64px;
    height: 64px;
    flex: none;
    border-radius: 10px;
    overflow: hidden;
    background: linear-gradient(135deg, #f3e3d0, #ecd2c4);
  }
  h3 {
    margin: 0;
    font-size: 1.1rem;
  }
  p {
    margin: 0.15rem 0 0;
    color: var(--muted);
    font-size: 0.85rem;
  }
</style>
