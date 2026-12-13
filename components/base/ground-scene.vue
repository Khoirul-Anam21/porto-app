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
    /** where objects are planted, as a fraction of the grass image's own
        height measured up from its bottom */
    plantLine?: number
    /** how much of the grass, from the bottom, is redrawn in front of the
        objects so their feet still read as standing in it */
    frontCover?: number
}>(), {
    grassWidth: 240,
    align: 'right',
    plantLine: 0.15,
    frontCover: 0.2,
})

const MAX_OBJECT = 160
const MAX_GRASS = 270

const grassWidthPx = computed(() => Math.min(props.grassWidth, MAX_GRASS))
const grassHeightPx = computed(() => (grassWidthPx.value * props.grassH) / props.grassW)
const baseline = computed(() => grassHeightPx.value * props.plantLine)
// only the lowest slice of the grass is redrawn on top, so the rest of each
// object's height stays clear of it instead of being buried
const frontClip = computed(() => `inset(${(1 - props.frontCover) * 100}% 0 0 0)`)

const placed = computed(() =>
    props.objects.map((o) => {
        const width = Math.min(o.width, MAX_OBJECT)
        const height = (width * o.h) / o.w
        const lift = o.lift ?? 0
        return {
            ...o,
            width,
            height,
            bottom: baseline.value + lift,
            // a lifted (floating) piece never touches the grass, so it stays
            // above the front overlay too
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
        <!-- the full blade, behind everything, so nothing planted in it is hidden -->
        <img class="ground-grass ground-grass-back decor-img" :src="grass" alt="" :width="grassW" :height="grassH"
            decoding="async" :style="{ '--g-w': grassWidthPx }" />
        <img v-for="p in placed" :key="p.src" class="ground-obj decor-img"
            :class="{ 'float-soft': p.float, 'ground-front': p.front }" :src="p.src" alt="" :width="p.w" :height="p.h"
            decoding="async" :style="{ '--o-w': p.width, '--o-b': p.bottom, '--o-x': p.x ?? 0 }" />
        <!-- the same blade again, clipped to its own bottom slice, so only each
             object's feet disappear into it -->
        <img class="ground-grass ground-grass-front decor-img" :src="grass" alt="" :width="grassW" :height="grassH"
            decoding="async" :style="{ '--g-w': grassWidthPx, clipPath: frontClip }" />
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

/* a floating piece (never planted) clears the front overlay entirely */
.ground-front {
    z-index: 3;
}

.ground-grass {
    bottom: 0;
    width: calc(var(--g-w) * var(--gs-s) * 1px);
}

.ground-grass-back {
    z-index: 0;
}

.ground-grass-front {
    z-index: 2;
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
