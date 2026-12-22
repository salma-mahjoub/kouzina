<script lang="ts">
  let { name, size = 22 }: { name: 'recipes' | 'plus' | 'user' | 'settings' | 'info'; size?: number } = $props()
</script>

<svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'recipes'}
    <path d="M3 5.5l9 1.8v12.2l-9-1.8zM21 5.5l-9 1.8v12.2l9-1.8z" /><path d="M6 10l3 .6M6 13l3 .6M18 10l-3 .6M18 13l-3 .6" />
  {:else if name === 'plus'}
    <path d="M12 5v14M5 12h14" />
  {:else if name === 'user'}
    <circle cx="12" cy="8.5" r="3.6" /><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" />
  {:else if name === 'settings'}
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" />
  {:else}
    <circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5M12 7.6v.1" />
  {/if}
</svg>
