<script lang="ts">
  export type IconName =
    | 'recipes'
    | 'plus'
    | 'user'
    | 'close'
    | 'camera'
    | 'trash'
    | 'pencil'
    | 'clipboard'
    | 'timer'
    | 'bell'
    | 'check'

  let { name, size = 22, stroke = 1.7 }: { name: IconName; size?: number; stroke?: number } = $props()
</script>

<svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" stroke-width={stroke} stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
  {#if name === 'recipes'}
    <path d="M3 5.5l9 1.8v12.2l-9-1.8zM21 5.5l-9 1.8v12.2l9-1.8z" /><path d="M6 10l3 .6M6 13l3 .6M18 10l-3 .6M18 13l-3 .6" />
  {:else if name === 'plus'}
    <path d="M12 5v14M5 12h14" />
  {:else if name === 'close'}
    <path d="M6 6l12 12M18 6L6 18" />
  {:else if name === 'camera'}
    <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7H8l1.2-2h5.6L16 7h2.5A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" /><circle cx="12" cy="13" r="3.4" />
  {:else if name === 'trash'}
    <path d="M5 7h14M10 7V5h4v2M7 7l.8 12h8.4L17 7M10.5 11v5M13.5 11v5" />
  {:else if name === 'pencil'}
    <path d="M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17zM13.5 7.5l3 3" />
  {:else if name === 'clipboard'}
    <rect x="6" y="5" width="12" height="16" rx="2" /><path d="M9.5 5V4h5v1M9 11h6M9 15h4" />
  {:else if name === 'timer'}
    <circle cx="12" cy="13.5" r="7" /><path d="M12 13.5V9.5M9.5 3h5M18.5 6l1.2-1.2" />
  {:else if name === 'bell'}
    <path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21h4" />
  {:else if name === 'check'}
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  {:else}
    <circle cx="12" cy="8.5" r="3.6" /><path d="M4.5 20c.8-4 3.8-6 7.5-6s6.7 2 7.5 6" />
  {/if}
</svg>
