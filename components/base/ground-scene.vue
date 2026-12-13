<script setup lang="ts">
/* A bottom "ground" scene: a grass strip with objects standing in it.
   It sits flush on the card's bottom corner (it cancels the card's padding and
   matches its radius) and it takes its own space in the flow, so it can never
   cover content, however short the page is. */

export type GroundObject = {
    /** path under /public, e.g. /images/projects/toolbox.webp */
    src: string
    /** intrinsic size, for the width/height attributes */
    w: number
    h: number
    /** rendered width in px at full size */
    width: number
    /** px offset from the anchored edge */
    x?: number
    /** px above the planted position, for pieces that hover (never planted) */
    lift?: number
    /** gentle float */
    float?: boolean
}

const props = withDefaults(defineProps<{
    /** grass image path, intrinsic size and rendered width */
    grass: string
    grassW: number
    grassH: number
    grassWidth?: number
    objects: GroundObject[]
    align?: 'left' | 'right'
    /** where the grass reads as solid, as a fraction of the grass image height
        measured up from its bottom; both grass cut-outs thicken around here */
    grassLine?: number
}>(), {
    grassWidth: 240,
    align: 'right',
    grassLine: 0.48,
})

const MAX_OBJECT = 160
const MAX_GRASS = 270
/** the grass hides this much of each object's height */
const OVERLAP = 0.15

const grassWidthPx = computed(() => Math.min(props.grassWidth, MAX_GRASS))
const grassHeightPx = computed(() => (grassWidthPx.value * props.grassH) / props.grassW)
const baseline = computed(() => grassHeightPx.value * props.grassLine)

const placed = computed(() =>
    props.objects.map((o) => {
        const width = Math.min(o.width, MAX_OBJECT)
        const height = (width * o.h) / o.w
        const lift = o.lift ?? 0
        return {
            ...o,
            width,
            height,
            // planted: the bottom OVERLAP of the object sits below the grass line
            bottom: baseline.value - height * OVERLAP + lift,
            front: lift > 0,
        }
    }),
)

// tall enough for every piece, plus room for the float travel
const stageHeight = computed(() =>
    Math.max(grassHeightPx.value, ...placed.value.map((p) => p.bottom + p.height)) + 8,
)
</script>

<template>
    <div class="ground" :class="`ground-${align}`" :style="{ '--gs-stage': stageHeight }" aria-hidden="true">
        <img v-for="p in placed" :key="p.src" class="ground-obj decor-img"
            :class="{ 'float-soft': p.float, 'ground-front': p.front }" :src="p.src" alt="" :width="p.w" :height="p.h"
            decoding="async" :style="{ '--o-w': p.width, '--o-b': p.bottom, '--o-x': p.x ?? 0 }" />
        <img class="ground-grass decor-img" :src="grass" alt="" :width="grassW" :height="grassH" decoding="async"
            :style="{ '--g-w': grassWidthPx }" />
    </div>
</template>

<style scoped>
.ground {
    --gs-s: 1;
    position: relative;
    /* cancels the content card's padding, so the scene ends on its bottom corner */
    margin: 0 -1rem -1rem;
    height: calc(var(--gs-stage) * var(--gs-s) * 1px);
    pointer-events: none;
}

.ground-obj,
.ground-grass {
    position: absolute;
    display: block;
    height: auto;
    max-width: none;
    user-select: none;
}

.ground-obj {
    z-index: 1;
    width: calc(var(--o-w) * var(--gs-s) * 1px);
    bottom: calc(var(--o-b) * var(--gs-s) * 1px);
}

.ground-front {
    z-index: 3;
}

.ground-grass {
    z-index: 2;
    bottom: 0;
    width: calc(var(--g-w) * var(--gs-s) * 1px);
}

.ground-right .ground-obj {
    right: calc(var(--o-x) * var(--gs-s) * 1px);
}

.ground-left .ground-obj {
    left: calc(var(--o-x) * var(--gs-s) * 1px);
}

.ground-right .ground-grass {
    right: 0;
    /* the card's own radius */
    border-bottom-right-radius: 1rem;
}

.ground-left .ground-grass {
    left: 0;
    border-bottom-left-radius: 1rem;
}

@media (min-width: 640px) {
    .ground {
        margin: 0 -1.5rem -1.5rem;
    }
}

@media (max-width: 767px) {
    .ground {
        --gs-s: 0.6;
    }
}
</style>
