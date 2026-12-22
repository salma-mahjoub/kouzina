<script lang="ts">
  /** Line-art utensils and ingredients that drift gently behind the cooking steps. */
  let { step = 0, shift = 0 }: { step?: number; shift?: number } = $props()

  const items = [
    { icon: 'whisk', x: 8, y: 14, size: 54, depth: 0.5, dur: 7, delay: 0, rot: -18 },
    { icon: 'tomato', x: 78, y: 10, size: 46, depth: 0.9, dur: 6, delay: 1.2, rot: 8 },
    { icon: 'spoon', x: 86, y: 44, size: 58, depth: 0.4, dur: 8, delay: 0.6, rot: 24 },
    { icon: 'egg', x: 6, y: 56, size: 38, depth: 1, dur: 5.5, delay: 2, rot: -10 },
    { icon: 'fork', x: 70, y: 76, size: 56, depth: 0.6, dur: 7.5, delay: 0.3, rot: -22 },
    { icon: 'lemon', x: 22, y: 82, size: 44, depth: 0.8, dur: 6.5, delay: 1.6, rot: 14 },
    { icon: 'carrot', x: 46, y: 6, size: 50, depth: 0.3, dur: 9, delay: 2.4, rot: 32 },
  ]
</script>

<div class="floaties" aria-hidden="true">
  {#each items as it (it.icon)}
    <div class="pos" style:left={`${it.x}%`} style:top={`${it.y}%`} style:transform={`translateX(${shift * it.depth}px)`}>
      {#key step}
        <div class="pop" style:animation-delay={`${it.delay * 0.08}s`}>
          <svg
            class="bob"
            viewBox="0 0 48 48"
            width={it.size}
            height={it.size}
            style:--r={`${it.rot}deg`}
            style:animation-duration={`${it.dur}s`}
            style:animation-delay={`${-it.delay}s`}
          >
            {#if it.icon === 'whisk'}
              <path d="M24 3v12M24 15c-10 4-12 20 0 28M24 15c10 4 12 20 0 28M24 15c-4 5-4 23 0 28M24 15c4 5 4 23 0 28" />
            {:else if it.icon === 'spoon'}
              <ellipse cx="24" cy="12" rx="8" ry="10" /><path d="M24 22v24" />
            {:else if it.icon === 'fork'}
              <path d="M15 3v14c0 4 3 6 9 6s9-2 9-6V3M24 3v20M24 23v22" />
            {:else if it.icon === 'tomato'}
              <circle cx="24" cy="27" r="16" /><path d="M24 11l-5-5M24 11l5-5M24 11l-9 1M24 11l9 1M24 11V4" />
            {:else if it.icon === 'lemon'}
              <path d="M5 24C5 14 14 9 24 9s19 5 19 15-9 15-19 15S5 34 5 24zM3 24h3M42 24h3M24 9" />
            {:else if it.icon === 'egg'}
              <path d="M24 5C15 5 9 20 9 29a15 15 0 0030 0C39 20 33 5 24 5z" />
            {:else}
              <path d="M30 14C22 22 10 38 7 42c4-2 20-14 28-22M30 14c2-6 6-8 9-8-1 3-3 7-9 8M30 14l-5-5M35 20l5 5" />
            {/if}
          </svg>
        </div>
      {/key}
    </div>
  {/each}
</div>

<style>
  .floaties {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    color: var(--cream);
  }
  .pos {
    position: absolute;
    transition: transform 0.7s cubic-bezier(0.32, 0.72, 0, 1);
  }
  .pop {
    animation: pop 0.9s cubic-bezier(0.32, 0.72, 0, 1) both;
  }
  svg {
    display: block;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
    stroke-linecap: round;
    stroke-linejoin: round;
    opacity: 0.16;
    animation: bob 7s ease-in-out infinite alternate;
  }
  @keyframes bob {
    from {
      transform: translateY(0) rotate(var(--r));
    }
    to {
      transform: translateY(-14px) rotate(calc(var(--r) + 9deg));
    }
  }
  @keyframes pop {
    from {
      transform: scale(0.6) translateY(10px);
      opacity: 0;
    }
    60% {
      transform: scale(1.12);
    }
    to {
      transform: scale(1);
      opacity: 1;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    svg,
    .pop {
      animation: none;
    }
    svg {
      transform: rotate(var(--r));
    }
  }
</style>
