<script lang="ts" generics="T extends string">
  let {
    options,
    value = $bindable(),
    label = '',
  }: { options: { value: T; label: string }[]; value: T; label?: string } = $props()
  const index = $derived(Math.max(0, options.findIndex((o) => o.value === value)))
</script>

<div class="seg" role="radiogroup" aria-label={label} style:--n={options.length} style:--i={index}>
  <span class="thumb" aria-hidden="true"></span>
  {#each options as option (option.value)}
    <button
      type="button"
      role="radio"
      aria-checked={option.value === value}
      class={option.value === value ? 'on' : ''}
      onclick={() => (value = option.value)}
    >
      {option.label}
    </button>
  {/each}
</div>

<style>
  .seg {
    position: relative;
    display: grid;
    grid-template-columns: repeat(var(--n), 1fr);
    padding: 3px;
    border-radius: 12px;
    background: var(--line);
  }
  .thumb {
    position: absolute;
    top: 3px;
    bottom: 3px;
    left: 3px;
    width: calc((100% - 6px) / var(--n));
    border-radius: 9px;
    background: var(--paper);
    box-shadow: 0 1px 4px rgb(0 0 0 / 0.15);
    transform: translateX(calc(var(--i) * 100%));
    transition: transform 0.4s cubic-bezier(0.32, 0.72, 0, 1);
  }
  button {
    position: relative;
    border: 0;
    background: none;
    padding: 0.55rem 0.5rem;
    color: var(--muted);
    font-weight: 500;
    transition: color 0.2s;
  }
  button.on {
    color: var(--ink);
  }
</style>
