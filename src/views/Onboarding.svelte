<script lang="ts">
  import { fade } from 'svelte/transition'
  import Logo from '../components/Logo.svelte'
  import { finishOnboarding } from '../lib/onboarding'
  import { lang, tr, type Lang } from '../lib/i18n'

  const slides = ['paste', 'offline', 'cook'] as const

  let step = $state(0) // 0 = language, 1..3 = slides
  let index = $state(0)
  let track = $state<HTMLElement>()

  function choose(value: Lang) {
    lang.set(value)
    step = 1
  }

  function onScroll() {
    if (!track) return
    index = Math.round(track.scrollLeft / track.clientWidth)
  }

  function go(to: number) {
    track?.scrollTo({ left: to * track.clientWidth, behavior: 'smooth' })
  }

  function next() {
    if (index >= slides.length - 1) finishOnboarding()
    else go(index + 1)
  }
</script>

<div class="onboarding">
  {#if step === 0}
    <section class="language" in:fade={{ duration: 400 }}>
      <span class="mark"><Logo size={56} stroke={1.5} /></span>
      <h1>{__APP_NAME__}</h1>
      <p class="hello">Bienvenue · Welcome</p>
      <div class="choices">
        <button onclick={() => choose('fr')}><strong>Français</strong><span>Continuer</span></button>
        <button onclick={() => choose('en')}><strong>English</strong><span>Continue</span></button>
      </div>
    </section>
  {:else}
    <section class="slides" in:fade={{ duration: 400 }}>
      <button class="skip" onclick={finishOnboarding}>{$tr('skip')}</button>

      <div class="track" bind:this={track} onscroll={onScroll}>
        {#each slides as slide (slide)}
          <article>
            <div class="art" aria-hidden="true">
              {#if slide === 'paste'}
                <svg viewBox="0 0 200 160" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="14" y="22" width="74" height="104" rx="10" class="soft" />
                  <path d="M28 46h46M28 62h40M28 78h46M28 94h30" class="soft" />
                  <path d="M96 74h22" class="accent flow" />
                  <path d="M112 66l8 8-8 8" class="accent flow" />
                  <rect x="128" y="22" width="60" height="44" rx="9" />
                  <path d="M138 38h24M138 50h34" />
                  <rect x="128" y="76" width="60" height="50" rx="9" />
                  <path d="M138 92h4M148 92h30M138 104h4M148 104h24M138 116h4M148 116h28" class="accent" />
                </svg>
              {:else if slide === 'offline'}
                <svg viewBox="0 0 200 160" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M54 112a28 28 0 0 1 4-55 40 40 0 0 1 76-6 32 32 0 0 1 8 61z" />
                  <path d="M24 134L176 24" class="accent" />
                  <rect x="78" y="76" width="44" height="46" rx="7" class="soft bob" />
                  <path d="M88 90h24M88 102h18" class="soft bob" />
                </svg>
              {:else}
                <svg viewBox="0 0 200 160" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M52 78h96l-8 44a14 14 0 0 1-14 12H74a14 14 0 0 1-14-12z" />
                  <path d="M44 78h112M84 66h32" />
                  <path d="M80 52c-6-8 6-12 0-22M100 52c-6-8 6-12 0-22M120 52c-6-8 6-12 0-22" class="accent steam" />
                  <path d="M30 118l-12 0M18 118l7-7M18 118l7 7" class="soft" />
                  <path d="M170 118l12 0M182 118l-7-7M182 118l-7 7" class="soft" />
                </svg>
              {/if}
            </div>
            <h2>{$tr(`intro_${slide}_title`)}</h2>
            <p>{$tr(`intro_${slide}_text`)}</p>
          </article>
        {/each}
      </div>

      <footer>
        <div class="dots" role="tablist" aria-label="Introduction">
          {#each slides as slide, i (slide)}
            <button
              role="tab"
              aria-selected={i === index}
              aria-label={`${i + 1} / ${slides.length}`}
              class={i === index ? 'on' : ''}
              onclick={() => go(i)}
            ></button>
          {/each}
        </div>
        <button class="primary" onclick={next}>{$tr(index === slides.length - 1 ? 'start' : 'next')}</button>
      </footer>
    </section>
  {/if}
</div>

<style>
  .onboarding {
    min-height: 100dvh;
    display: grid;
    place-items: center;
    padding: 1.5rem;
    box-sizing: border-box;
  }
  .language {
    display: grid;
    justify-items: center;
    gap: 0.4rem;
    text-align: center;
    width: min(100%, 420px);
  }
  .mark {
    color: var(--tomato);
  }
  h1 {
    margin: 0.3rem 0 0;
    font-size: 2.4rem;
    color: var(--tomato);
  }
  .hello {
    margin: 0 0 1.6rem;
    color: var(--muted);
  }
  .choices {
    display: grid;
    gap: 0.8rem;
    width: 100%;
  }
  .choices button {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1.1rem 1.3rem;
    border: 1px solid var(--line);
    border-radius: 18px;
    background: var(--paper);
    color: var(--ink);
    font-size: 1.1rem;
    transition: transform 0.35s cubic-bezier(0.32, 0.72, 0, 1), border-color 0.2s;
  }
  .choices button:hover {
    border-color: var(--tomato);
  }
  .choices button:active {
    transform: scale(0.98);
  }
  .choices strong {
    font-family: var(--font-serif);
    font-size: 1.35rem;
    font-weight: 600;
  }
  .choices span {
    color: var(--tomato);
    font-size: 0.9rem;
  }

  .slides {
    position: relative;
    display: grid;
    grid-template-rows: 1fr auto;
    width: min(100%, 520px);
    height: min(100dvh - 3rem, 680px);
  }
  .skip {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 1;
    border: 0;
    background: none;
    color: var(--muted);
    padding: 0.4rem 0.6rem;
  }
  .track {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .track::-webkit-scrollbar {
    display: none;
  }
  article {
    flex: none;
    width: 100%;
    scroll-snap-align: center;
    display: grid;
    align-content: center;
    justify-items: center;
    gap: 0.8rem;
    padding: 0 1rem;
    text-align: center;
    box-sizing: border-box;
  }
  .art {
    width: min(78%, 300px);
    color: var(--ink);
    margin-bottom: 1rem;
  }
  .art :global(.accent) {
    stroke: var(--tomato);
  }
  .art :global(.soft) {
    stroke: var(--muted);
  }
  .art :global(.flow) {
    animation: nudge 1.8s cubic-bezier(0.32, 0.72, 0, 1) infinite;
  }
  .art :global(.bob) {
    animation: bob 3s ease-in-out infinite;
  }
  .art :global(.steam) {
    stroke-dasharray: 6 6;
    animation: rise 2.4s linear infinite;
  }
  @keyframes nudge {
    50% { transform: translateX(6px); }
  }
  @keyframes bob {
    50% { transform: translateY(-4px); }
  }
  @keyframes rise {
    to { stroke-dashoffset: -24; }
  }
  h2 {
    margin: 0;
    font-size: 1.9rem;
    line-height: 1.15;
  }
  article p {
    margin: 0;
    color: var(--muted);
    font-size: 1.05rem;
    line-height: 1.5;
    max-width: 34ch;
  }
  footer {
    display: grid;
    justify-items: center;
    gap: 1.2rem;
    padding-top: 1rem;
  }
  .dots {
    display: flex;
    gap: 0.5rem;
  }
  .dots button {
    width: 0.55rem;
    height: 0.55rem;
    padding: 0;
    border: 0;
    border-radius: 999px;
    background: var(--line);
    transition: width 0.35s cubic-bezier(0.32, 0.72, 0, 1), background 0.2s;
  }
  .dots .on {
    width: 1.6rem;
    background: var(--tomato);
  }
  .primary {
    width: 100%;
    border: 0;
    border-radius: var(--radius);
    padding: 0.9rem;
    background: var(--tomato);
    color: #fff;
    font-weight: 600;
    font-size: 1rem;
  }
  @media (prefers-reduced-motion: reduce) {
    .art :global(*) {
      animation: none !important;
    }
  }
</style>
