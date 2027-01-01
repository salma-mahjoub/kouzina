<script lang="ts">
  import { hashSeed, pickDistinct, type PlaceholderKind } from '../lib/placeholder'

  let { kind, seed }: { kind: PlaceholderKind; seed: string } = $props()

  // Each drawing is line art on a 64 x 64 grid.
  const ART: Record<string, string> = {
    cake: '<path d="M8 50V31L56 21v29z"/><path d="M8 40l48-10"/><path d="M8 31c6-5 9 2 14-3s9 2 14-3 9 1 14-3 5-1 6-1"/><circle cx="44" cy="14" r="5"/><path d="M44 9l4-6"/>',
    strawberry: '<path d="M32 58C15 49 10 32 16 25c5-5 11-2 16-2s11-3 16 2c6 7 1 24-16 33z"/><path d="M21 22l11 6 11-6M32 15v13M26 19l-2-6M38 19l2-6"/><path d="M24 34v.1M32 40v.1M40 34v.1M28 47v.1M37 47v.1"/>',
    cupcake: '<path d="M14 36h36l-5 21H19z"/><path d="M24 36l2 21M32 36v21M40 36l-2 21"/><path d="M12 36c-2-9 7-11 9-17 3-8 18-8 22 0 2 6 11 8 9 17"/><circle cx="32" cy="10" r="4"/>',
    donut: '<circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="7"/><path d="M18 20l5 3M42 16l-4 5M49 32l-6 1M44 46l-5-3M24 50l2-6M14 36l6-1"/>',
    cherries: '<circle cx="20" cy="46" r="9"/><circle cx="44" cy="44" r="9"/><path d="M20 37C22 24 30 14 40 8M44 35C43 24 42 16 40 8"/><path d="M40 8c6-4 12-1 14 2-6 2-11 1-14-2z"/>',
    macaron: '<path d="M10 28c0-10 10-16 22-16s22 6 22 16z"/><path d="M10 36c0 10 10 16 22 16s22-6 22-16z"/><path d="M12 32h40" stroke-dasharray="3 3"/>',
    drumstick: '<path d="M20 42C8 32 12 14 28 12s26 5 24 18c-1 8-8 14-17 14-5 0-11-1-15-2z"/><path d="M40 43l10 10M46 51l-5 6M52 57l6-5"/><path d="M24 22c3-3 8-4 11-2"/>',
    pan: '<ellipse cx="28" cy="36" rx="22" ry="10"/><ellipse cx="28" cy="36" rx="14" ry="5.5"/><path d="M50 33l12-5"/><circle cx="28" cy="36" r="3.5"/>',
    tomato: '<path d="M32 16c-14 0-22 8-22 20s10 20 22 20 22-8 22-20-8-20-22-20z"/><path d="M32 16l-9 6 9 2 9-2z"/><path d="M32 16v-8"/>',
    chili: '<path d="M16 22c5-8 18-8 24 2 6 9 15 20 22 28-13 1-32-5-40-18-4-6-8-9-6-12z"/><path d="M16 22c-3-6-1-12 6-14"/>',
    garlic: '<path d="M32 58c-15 0-22-10-15-21 3-5 11-9 15-20 4 11 12 15 15 20 7 11 0 21-15 21z"/><path d="M32 17v41M24 35c-5 8-3 17 3 23M40 35c5 8 3 17-3 23"/><path d="M32 17c0-4 2-7 4-9"/>',
    cutlery: '<path d="M16 6v18c0 5 5 7 5 7v27M10 6v14M22 6v14"/><path d="M46 6c-7 5-7 20 0 27v25"/>',
    fish: '<path d="M6 32c10-14 26-14 38 0-12 14-28 14-38 0z"/><path d="M44 32l14-10v20z"/><circle cx="18" cy="29" r="1.5"/><path d="M26 24c3 5 3 11 0 16"/>',
    pot: '<path d="M12 30h40v16a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z"/><path d="M8 30h48M27 24h10"/><path d="M24 18c-4-5 4-7 0-12M32 18c-4-5 4-7 0-12M40 18c-4-5 4-7 0-12"/>',
    spoon: '<ellipse cx="32" cy="18" rx="10" ry="13"/><path d="M32 31v27"/>',
    whisk: '<path d="M32 4v22"/><path d="M32 26c-15 0-15 32 0 32M32 26c15 0 15 32 0 32M32 26c-7 0-7 32 0 32M32 26c7 0 7 32 0 32"/>',
    wheat: '<path d="M32 60V18"/><path d="M32 22c-8-2-10-8-10-13 8 0 10 6 10 13zM32 22c8-2 10-8 10-13-8 0-10 6-10 13zM32 35c-8-2-10-8-10-13 8 0 10 6 10 13zM32 35c8-2 10-8 10-13-8 0-10 6-10 13zM32 48c-8-2-10-8-10-13 8 0 10 6 10 13zM32 48c8-2 10-8 10-13-8 0-10 6-10 13z"/>',
    leaf: '<path d="M10 54C10 28 27 10 54 10c0 27-17 44-44 44z"/><path d="M10 54l26-26"/>',
    bowl: '<path d="M6 30h52c0 17-11 27-26 27S6 47 6 30z"/><path d="M22 22c0-5 5-6 3-11M34 22c0-5 5-6 3-11"/>',
  }
  const POOLS: Record<PlaceholderKind, string[]> = {
    sweet: ['cake', 'strawberry', 'cupcake', 'donut', 'cherries', 'macaron'],
    savory: ['drumstick', 'pan', 'tomato', 'chili', 'garlic', 'cutlery', 'fish'],
    other: ['pot', 'spoon', 'whisk', 'wheat', 'leaf', 'bowl'],
  }
  // Centre piece first, then the two on the sides: [x, y, scale, rotation]
  const SLOTS: Array<[number, number, number, number]> = [
    [100, 60, 1.15, -6],
    [40, 82, 0.7, 14],
    [160, 40, 0.75, -12],
  ]

  const place = (i: number) => {
    const [x, y, scale, rotation] = SLOTS[i]
    return `translate(${x} ${y}) rotate(${rotation}) scale(${scale}) translate(-32 -32)`
  }

  const picks = $derived(pickDistinct(POOLS[kind], seed, 3))
  const flip = $derived(hashSeed(seed + 'flip') % 2 === 0)
  const dots = $derived(
    Array.from({ length: 7 }, (_, i) => {
      const h = hashSeed(`${seed}-${i}`)
      return { x: 8 + (h % 184), y: 8 + ((h >> 8) % 104), r: 1 + ((h >> 16) % 3) * 0.6 }
    }),
  )
</script>

<svg class={kind} viewBox="0 0 200 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  {#each dots as d, i (i)}<circle cx={d.x} cy={d.y} r={d.r} class="dot" />{/each}
  <g class="art" fill="none" stroke-linecap="round" stroke-linejoin="round" transform={flip ? 'translate(200 0) scale(-1 1)' : undefined}>
    {#each picks as name, i (name)}
      <g transform={place(i)} stroke-width={2.4 / SLOTS[i][2]}>
        {@html ART[name]}
      </g>
    {/each}
  </g>
</svg>

<style>
  svg {
    display: block;
    width: 100%;
    height: 100%;
    color: #faf5ec;
  }
  .sweet {
    background: linear-gradient(140deg, #c0392e, #9e241b);
  }
  .savory {
    background: linear-gradient(140deg, #8e1f17, #b73329);
  }
  .other {
    background: linear-gradient(140deg, #a6322a, #7d1712);
  }
  .art {
    stroke: currentColor;
    opacity: 0.92;
  }
  .dot {
    fill: currentColor;
    opacity: 0.35;
  }
</style>
