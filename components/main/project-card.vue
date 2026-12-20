<script setup lang="ts">
import { type Project } from '../../stores/model-store';

const props = withDefaults(defineProps<{
  project: Project
  featured?: boolean
  variant?: 'large' | 'side' | 'grid'
  index?: number
}>(), {
  featured: false,
  variant: 'grid',
  index: 0,
});

const emit = defineEmits<{
  open: [project: Project]
}>();

// cycles, not randomised, so layout stays stable between renders
const NO_IMAGE_ICONS = [
  '/images/projects/blueprint.webp',
  '/images/projects/browser.webp',
  '/images/projects/bulb.webp',
  '/images/projects/phone.webp',
];
const BACK_TINTS = ['var(--fill-3)', 'var(--fill-4)', 'var(--fill-1)', 'var(--fill-2)'];
const COVER_TINTS = ['var(--fill-1)', 'var(--fill-2)', 'var(--fill-3)', 'var(--fill-4)'];
const GRID_COVER_HEIGHTS = [190, 250, 210, 270];

const coverUrl = computed(() => {
  const cover = props.project.images?.[0];
  if (!cover?.file_url) return null;
  const width = props.variant === 'large' ? 1000 : 600;
  return cover.file_url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
});

const noImageIcon = computed(() => NO_IMAGE_ICONS[props.index % NO_IMAGE_ICONS.length]);

const backTint = computed(() => BACK_TINTS[props.index % BACK_TINTS.length]);
const coverTint = computed(() => COVER_TINTS[props.index % COVER_TINTS.length]);

const coverStyle = computed(() => {
  if (props.variant !== 'grid') return {};
  return { height: `${GRID_COVER_HEIGHTS[props.index % GRID_COVER_HEIGHTS.length]}px` };
});

// at most 1.5deg, cycled by index so neighbouring cards don't lean the same way
const tiltDeg = computed(() => {
  const magnitude = 0.5 + (props.index % 3) * 0.5;
  return props.index % 2 === 0 ? magnitude : -magnitude;
});

const wrapperStyle = computed(() => ({ '--tilt': `${tiltDeg.value}deg`, '--back-tint': backTint.value }));
</script>

<template>
  <button type="button" class="paper-stack" :class="[`paper-stack-${variant}`]" :style="wrapperStyle"
    @click="emit('open', project)">
    <span class="paper-stack-back"></span>
    <!-- not clipped, so the tape can hang above the sheet's own edge -->
    <span v-if="featured" class="paper-tape">Featured</span>
    <span class="paper-stack-front">
      <span class="paper-stack-cover" :style="coverStyle">
        <NuxtImg v-if="coverUrl" :src="coverUrl" :alt="project.title" class="paper-stack-cover-img" loading="lazy" />
        <span v-else class="paper-stack-cover-empty" :style="{ background: coverTint }">
          <img :src="noImageIcon" alt="" class="paper-stack-cover-icon decor-img" width="56" height="56" loading="lazy" />
        </span>
      </span>
      <span class="paper-stack-body">
        <span class="paper-stack-title">{{ project.title }}</span>
        <span v-if="project.summary" class="paper-stack-summary">{{ project.summary }}</span>
      </span>
    </span>
  </button>
</template>

<style scoped>
.paper-stack {
  position: relative;
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  text-align: left;
  background: transparent;
  border: 0;
  cursor: pointer;
  transform: rotate(var(--tilt, 0deg));
  filter:
    drop-shadow(0 2px 2px var(--decor-cast))
    drop-shadow(0 8px 12px var(--decor-cast));
  transition: transform 0.18s ease-out, filter 0.18s ease-out;
}

.paper-stack:hover,
.paper-stack:focus-visible {
  transform: rotate(var(--tilt, 0deg)) translateY(-5px);
  filter:
    drop-shadow(0 3px 3px var(--decor-cast))
    drop-shadow(0 14px 20px var(--decor-cast));
}

.paper-stack:focus-visible {
  outline: 2px solid rgb(var(--c-leaf));
  outline-offset: 5px;
}

.paper-stack:active {
  transform: rotate(var(--tilt, 0deg)) translateY(-2px);
}

/* the back sheet: same rectangle as the front, peeking out behind it */
.paper-stack-back {
  position: absolute;
  inset: 0;
  transform: translate(7px, 7px);
  background: var(--back-tint);
  border-radius: 6px;
}

.paper-stack-front {
  position: relative;
  display: flex;
  flex-direction: column;
  background: rgb(var(--c-paper));
  border-radius: 6px;
}

/* the cover: its own piece of paper, glued onto the front sheet */
.paper-stack-cover {
  position: relative;
  display: block;
  width: calc(100% - 28px);
  margin: 16px 14px 0;
  overflow: hidden;
  flex-shrink: 0;
  border-radius: 4px;
}

.paper-stack-cover-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.paper-stack-cover-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.paper-stack-cover-icon {
  width: 56px;
  height: 56px;
  object-fit: contain;
}

.paper-stack-body {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.85rem 1.1rem 1.2rem;
}

.paper-stack-title {
  font-weight: 700;
  font-size: 1.05rem;
  color: rgb(var(--c-bark));
  line-height: 1.3;
}

.paper-stack-summary {
  font-size: 0.875rem;
  color: rgb(var(--c-bark-light));
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* a small strip of tape, torn at both ends, laid across the top edge */
.paper-tape {
  position: absolute;
  top: -10px;
  left: 18px;
  z-index: 1;
  padding: 4px 16px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: rgb(var(--c-bark));
  background: var(--fill-2);
  clip-path: var(--paper-tape-cut);
  transform: rotate(-3deg);
  filter: drop-shadow(0 2px 2px var(--decor-cast));
}

/* cover sizing per variant */
.paper-stack-large .paper-stack-cover {
  height: 230px;
}

.paper-stack-side .paper-stack-cover {
  height: 170px;
}

@media (min-width: 1024px) {
  .paper-stack-large .paper-stack-cover {
    height: 420px;
  }

  .paper-stack-side .paper-stack-cover {
    height: 195px;
  }
}

@media (max-width: 639px) {
  .paper-stack {
    --tilt: 0deg;
  }
}

@media (prefers-reduced-motion: reduce) {
  .paper-stack {
    transition: none;
  }

  .paper-stack:hover,
  .paper-stack:focus-visible,
  .paper-stack:active {
    transform: rotate(var(--tilt, 0deg));
  }
}
</style>
