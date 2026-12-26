<script setup lang="ts">

import { type MainContent } from '../stores/model-store';

const { status, data, execute } = useLazyFetch("/api/main_content", { server: false });

const content: Ref<MainContent | null> = computed(() => data.value ? { ...data.value } : null);

const config = useRuntimeConfig()

const pageRoot = ref<HTMLElement | null>(null)

usePageMotion(pageRoot, {
    intro: ['.hero-title', '.hero-description', '.hero-cta'],
    reveal: [
        '.specialty-card',
        '.language-item',
        // these sit on the card's own edges, so they fade where a move
        // would open a seam
        { sel: '.decor-item', fade: true },
        { sel: '.garden-item', fade: true },
    ],
    ready: computed(() => status.value === 'success'),
})

// only the active theme's sky art is requested
const { isDark } = useTheme()
const cloudArt = computed(() => (isDark.value
    ? { src: '/images/theme/cloud-night.webp', w: 263, h: 174 }
    : { src: '/images/nature/extracted/cloud-small.webp', w: 86, h: 38 }))
const bird1Art = computed(() => (isDark.value
    ? { src: '/images/theme/stars.webp', w: 233, h: 253 }
    : { src: '/images/nature/extracted/bird-1.webp', w: 28, h: 11 }))
const bird2Art = computed(() => (isDark.value
    ? { src: '/images/theme/stars.webp', w: 233, h: 253 }
    : { src: '/images/nature/extracted/bird-2.webp', w: 29, h: 13 }))

const detailsEl = ref<HTMLElement | null>(null)

const goToDetails = () => {
    const el = detailsEl.value
    if (!el) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' })
    el.focus({ preventScroll: true })
}

</script>

<template>
  <section ref="pageRoot" class="scroll-smooth page-content relative isolate">
    <div class="hero">
      <div class="hero-copy">
        <h1 class="hero-title">Hi, I'm Anam</h1>
        <p class="hero-description text-bark">I build web and payment systems that cut out the busywork.</p>
        <button type="button" class="paper-btn hero-cta" @click="goToDetails">Get to know me ↓</button>
      </div>
      <MainHeroScene />
    </div>

    <div id="about-details" ref="detailsEl" tabindex="-1"
      class="about-details h-max flex flex-col justify-start gap-4 px-2 sm:px-8 md:px-3 lg:px-8 xl:px-12 py-4 sm:py-8 md:py-11 lg:py-16">
      <div>
        <div class="relative flex items-center gap-2 pb-4">
          <h2 class="text-2xl sm:text-3xl">About Me</h2>
          <BaseRoundDecor />
          <div class="sky-accents" aria-hidden="true">
            <img class="decor-item decor-dim accent-cloud" :src="cloudArt.src" :width="cloudArt.w" :height="cloudArt.h" alt="" decoding="async" />
            <img class="decor-item decor-dim accent-bird-1" :src="bird1Art.src" :width="bird1Art.w" :height="bird1Art.h" alt="" decoding="async" />
            <img class="decor-item decor-dim accent-bird-2" :src="bird2Art.src" :width="bird2Art.w" :height="bird2Art.h" alt="" decoding="async" />
          </div>
        </div>
        <BaseLoadState :status="status" what="this page" :retry="execute" :rows="4" :cards="4" />

        <p v-if="status === 'success'" class="text-sm md:text-lg text-bark">{{ content?.about_desc }}</p>
      </div>

      <div class="relative mb-6">
        <h2 v-if="status === 'success'" class="text-2xl sm:text-3xl pb-4">My Specialties</h2>
        <div v-if="status === 'success'" class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] xl:grid-cols-2 gap-4 w-full">
          <BaseCardPulsar v-for="(item, index) in content?.specialties" :key="index" :index-color="index" class="!w-full !max-w-none specialty-card"
            >
            <template v-slot="{ textStyle }">
              <div class="w-full flex flex-col justify-start p-4 sm:p-6 gap-2">
                <div class="w-12 sm:w-[30%]">
                  <!-- the heading beside it already names the specialty -->
                  <NuxtImg :src="`${item.icon_img}`" alt=""></NuxtImg>
                </div>
                <div :class="textStyle" class="space-y-1">
                  <h3 class="text-lg sm:text-xl font-bold">{{ item.title }}</h3>
                  <p class="text-xs sm:text-sm">{{ item.description }} </p>
                </div>
              </div>
            </template>
          </BaseCardPulsar>
        </div>
      </div>

      <div v-if="status === 'success'" class="relative">
        <h2 class="text-2xl sm:text-3xl pb-4">Languages</h2>
        <div class="space-y-5">
          <LazyBaseLanguage v-for="(item, index) in content?.languages" :key="index"
            :language="item" class="language-item" />
        </div>
      </div>
    </div>

    <!-- one garden closing the card: flat edges sit on the card's own edges -->
    <div class="garden" aria-hidden="true">
      <img class="garden-item decor-dim garden-left" src="/images/home/hero/foliage-bottom-left.webp" alt=""
        width="733" height="478" decoding="async" />
      <img class="garden-item decor-dim garden-right" src="/images/home/hero/bush-right.webp" alt=""
        width="604" height="653" decoding="async" />
    </div>
  </section>
</template>

<style scoped>
/* ---- hero -------------------------------------------------------------- */

.hero {
    container-type: inline-size;
    position: relative;
    /* full bleed: cancels the content card's padding */
    margin: -1rem -1rem 0;
}

.hero-copy {
    position: relative;
    z-index: 2;
    /* card padding + details padding, so the copy lines up with the text below */
    padding: 1.5rem 1.5rem 1.25rem;
}

.hero-title {
    font-size: clamp(1.9rem, 1.1rem + 3.4cqw, 3.4rem);
    line-height: 1.1;
}

.hero-description {
    margin-top: 0.75rem;
    max-width: 30ch;
    font-size: clamp(0.95rem, 0.78rem + 0.8cqw, 1.2rem);
    line-height: 1.5;
}

.hero-cta {
    margin-top: 1.25rem;
}

@media (min-width: 640px) {
    .hero {
        margin: -1.5rem -1.5rem 0;
    }

    .hero-copy {
        padding: 1.5rem 3.5rem 1.25rem;
    }
}

@media (min-width: 768px) {
    .hero-copy {
        padding: 1.5rem 2.25rem 1.25rem;
    }
}

/* text sits over the sky once the hero itself is wide enough */
@container (min-width: 640px) {
    .hero-copy {
        position: absolute;
        left: 10%;
        top: 12%;
        width: 44%;
        padding: 0;
    }

    /* a shallower ramp, so the copy still clears the hills in a mid-width hero */
    .hero-title {
        font-size: clamp(1.7rem, 0.9rem + 3.1cqw, 3.4rem);
    }
}

@container (min-width: 820px) {
    .hero-copy {
        left: 12%;
        top: 16%;
        width: 40%;
    }
}

.about-details {
    scroll-margin-top: 5rem;
}

.about-details:focus {
    outline: none;
}

/* ---- sky accents, on the About Me heading's own row -------------------- */

.sky-accents {
    display: none;
    position: absolute;
    right: 0;
    top: 0;
    bottom: 0;
    width: 170px;
    pointer-events: none;
}

.decor-item {
    position: absolute;
    height: auto;
    max-width: none;
    user-select: none;
}

.accent-cloud { width: 70px; top: 2px; right: 0; }
.accent-bird-1 { width: 26px; top: 7px; right: 84px; }
.accent-bird-2 { width: 24px; top: 24px; right: 120px; }

@media (min-width: 768px) {
    .sky-accents {
        display: block;
    }
}

/* ---- the garden that closes the card ----------------------------------- */

.garden {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    /* cancels the content card's padding, so the plants end on its edges */
    margin: 0 -1rem -1rem;
    pointer-events: none;
}

.garden-item {
    display: block;
    height: auto;
    max-width: none;
    user-select: none;
}

.garden-left {
    width: clamp(130px, 30%, 240px);
    /* the card's own radius, since the card does not clip on this route */
    border-bottom-left-radius: 1rem;
}

.garden-right {
    width: clamp(90px, 22%, 180px);
    border-bottom-right-radius: 1rem;
}

@media (min-width: 640px) {
    .garden {
        margin: 0 -1.5rem -1.5rem;
    }
}
</style>
