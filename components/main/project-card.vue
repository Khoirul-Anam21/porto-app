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
const NO_IMAGE_FILLS = ['var(--fill-1)', 'var(--fill-2)', 'var(--fill-3)', 'var(--fill-4)'];
const GRID_COVER_HEIGHTS = [190, 250, 210, 270];

const coverUrl = computed(() => {
  const cover = props.project.images?.[0];
  if (!cover?.file_url) return null;
  const width = props.variant === 'large' ? 1000 : 600;
  return cover.file_url.replace('/upload/', `/upload/f_auto,q_auto,w_${width}/`);
});

const noImageIcon = computed(() => NO_IMAGE_ICONS[props.index % NO_IMAGE_ICONS.length]);
const noImageFill = computed(() => NO_IMAGE_FILLS[props.index % NO_IMAGE_FILLS.length]);

const coverStyle = computed(() => {
  if (props.variant !== 'grid') return {};
  return { height: `${GRID_COVER_HEIGHTS[props.index % GRID_COVER_HEIGHTS.length]}px` };
});

// at most 1.5deg, alternating sides so neighbouring cards don't lean the same way
const tiltDeg = computed(() => {
  const magnitude = 0.5 + (props.index % 3) * 0.5;
  return props.index % 2 === 0 ? magnitude : -magnitude;
});

const cardStyle = computed(() => ({ '--tilt': `${tiltDeg.value}deg` }));
</script>

<template>
  <button type="button" class="nb-card" :class="[`nb-card-${variant}`, { 'nb-card-featured': featured }]"
    :style="cardStyle" @click="emit('open', project)">
    <span v-if="featured" class="nb-badge">Featured</span>
    <span class="nb-cover" :style="coverStyle">
      <NuxtImg v-if="coverUrl" :src="coverUrl" :alt="project.title" class="nb-cover-img" loading="lazy" />
      <span v-else class="nb-cover-empty" :style="{ background: noImageFill }">
        <img :src="noImageIcon" alt="" class="nb-cover-icon decor-img" width="56" height="56" loading="lazy" />
      </span>
    </span>
    <span class="nb-body">
      <span class="nb-title">{{ project.title }}</span>
      <span v-if="project.summary" class="nb-summary">{{ project.summary }}</span>
    </span>
  </button>
</template>

<style scoped>
.nb-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  text-align: left;
  background: rgb(var(--c-paper));
  border: 2px solid rgb(var(--nb-ink));
  border-radius: 3px;
  box-shadow: 5px 5px 0 rgb(var(--nb-shadow));
  cursor: pointer;
  transform: rotate(var(--tilt, 0deg));
  transition: transform 0.18s ease-out, box-shadow 0.18s ease-out;
}

.nb-card:hover,
.nb-card:focus-visible {
  transform: rotate(var(--tilt, 0deg)) translateY(-4px);
  box-shadow: 7px 7px 0 rgb(var(--nb-shadow));
}

.nb-card:focus-visible {
  outline: 2px solid rgb(var(--c-leaf));
  outline-offset: 3px;
}

.nb-card:active {
  transform: rotate(var(--tilt, 0deg)) translateY(-1px);
  box-shadow: 3px 3px 0 rgb(var(--nb-shadow));
}

.nb-cover {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  border-bottom: 2px solid rgb(var(--nb-ink));
  flex-shrink: 0;
}

.nb-cover-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

.nb-cover-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.nb-cover-icon {
  width: 56px;
  height: 56px;
  object-fit: contain;
}

.nb-body {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
  padding: 0.9rem 1rem 1.1rem;
}

.nb-title {
  font-weight: 700;
  font-size: 1.05rem;
  color: rgb(var(--c-bark));
  line-height: 1.3;
}

.nb-summary {
  font-size: 0.875rem;
  color: rgb(var(--c-bark-light));
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.nb-badge {
  position: absolute;
  top: -12px;
  left: -10px;
  z-index: 1;
  padding: 3px 12px;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  color: white;
  background: rgb(var(--c-leaf-dark));
  border: 2px solid rgb(var(--nb-ink));
  border-radius: 3px;
  box-shadow: 3px 3px 0 rgb(var(--nb-shadow));
  transform: rotate(-4deg);
}

/* cover sizing per variant */
.nb-card-large .nb-cover {
  height: 230px;
}

.nb-card-side .nb-cover {
  height: 170px;
}

@media (min-width: 1024px) {
  .nb-card-large .nb-cover {
    height: 420px;
  }

  .nb-card-side .nb-cover {
    height: 195px;
  }
}

@media (max-width: 639px) {
  .nb-card {
    --tilt: 0deg;
  }
}

@media (prefers-reduced-motion: reduce) {
  .nb-card {
    transition: none;
  }

  .nb-card:hover,
  .nb-card:focus-visible,
  .nb-card:active {
    transform: rotate(var(--tilt, 0deg));
  }
}
</style>
