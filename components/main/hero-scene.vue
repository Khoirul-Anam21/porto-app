<script setup lang="ts">
import { gsap } from 'gsap'

const root = ref<HTMLElement | null>(null)
let ctx: gsap.Context | null = null

// back to front; left / top / width are % of the 3163 x 1831 wrapper
const pieces = [
    { name: 'sun', left: 60.29, top: 20.48, width: 13.53, w: 428, h: 429 },
    { name: 'cloud-sun', left: 70, top: 22.17, width: 9.71, w: 307, h: 182, kind: 'cloud' },
    { name: 'cloud-left', left: 43.41, top: 40.36, width: 11.98, w: 379, h: 179, kind: 'cloud' },
    { name: 'bird-1', left: 46.51, top: 25.01, width: 4.24, w: 134, h: 64, kind: 'bird' },
    { name: 'bird-2', left: 51.75, top: 31.02, width: 3.38, w: 107, h: 45, kind: 'bird' },
    { name: 'pines-left', left: 0, top: 37.9, width: 9.74, w: 308, h: 744 },
    { name: 'landscape-with-character', left: 0, top: 13.87, width: 100, w: 3163, h: 1577 },
]

onMounted(() => {
    if (!root.value) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    ctx = gsap.context(() => {
        // the scene fades up as one piece, so the artwork never drifts apart
        gsap.from(root.value, { y: 24, opacity: 0, duration: 0.9, ease: 'power2.out' })

        const loop = { ease: 'sine.inOut', yoyo: true, repeat: -1 }
        gsap.utils.toArray<HTMLElement>('.hero-cloud').forEach((cloud, i) => {
            gsap.fromTo(cloud, { x: -5 }, { x: 5, duration: 7 + i * 2, ...loop })
        })
        gsap.utils.toArray<HTMLElement>('.hero-bird').forEach((bird, i) => {
            gsap.to(bird, { y: -6, duration: 1.8 + i * 0.5, ...loop })
        })
    }, root.value)
})

onBeforeUnmount(() => ctx?.revert())
</script>

<template>
    <div class="hero-scene-clip" aria-hidden="true">
        <div ref="root" class="hero-scene">
            <img v-for="piece in pieces" :key="piece.name" :src="`/images/home/hero/${piece.name}.webp`" alt=""
                :width="piece.w" :height="piece.h" decoding="async"
                class="hero-piece" :class="piece.kind && `hero-${piece.kind}`"
                :style="{ left: `${piece.left}%`, top: `${piece.top}%`, width: `${piece.width}%` }" />

            <!-- torn paper edge hiding the landscape's flat bottom -->
            <svg class="hero-torn" viewBox="0 0 1200 60" preserveAspectRatio="none" focusable="false">
                <path
                    d="M0,60 L0,33 L41,21 L96,37 L151,17 L211,33 L263,15 L321,30 L385,13 L451,31 L506,18 L571,34 L629,16 L691,32 L753,14 L816,30 L871,18 L931,33 L991,15 L1051,29 L1111,16 L1161,31 L1200,19 L1200,60 Z"
                    fill="#F8F4EC" />
            </svg>

            <!-- complete cut-outs, so the overflow past the card edge is never a straight cut -->
            <img class="hero-cutout cutout-bush" src="/images/nature/extracted/bush-round.webp" alt=""
                width="143" height="88" decoding="async" />
            <img class="hero-cutout cutout-shrub" src="/images/nature/extracted/shrub-leafy.webp" alt=""
                width="54" height="88" decoding="async" />
            <img class="hero-cutout cutout-rock" src="/images/nature/extracted/rock-medium.webp" alt=""
                width="50" height="34" decoding="async" />
        </div>
    </div>
</template>

<style scoped>
.hero-scene-clip {
    position: relative;
    z-index: 0;
    width: 100%;
    /* stacked layout: the scene is oversized and anchored right, so it has to be clipped */
    overflow: hidden;
    pointer-events: none;
}

.hero-scene {
    position: relative;
    aspect-ratio: 3163 / 1831;
    width: 160%;
    margin-left: -60%;
}

.hero-piece {
    position: absolute;
    height: auto;
    max-width: none;
    user-select: none;
}

.hero-bird,
.hero-cutout {
    display: none;
}

.hero-torn {
    position: absolute;
    left: 0;
    bottom: -1px;
    z-index: 2;
    display: block;
    width: 100%;
    height: 7%;
}

.hero-cutout {
    position: absolute;
    z-index: 3;
    height: auto;
    max-width: none;
}

.cutout-bush {
    left: -28px;
    bottom: 1%;
    width: 130px;
}

.cutout-shrub {
    right: -30px;
    bottom: 3%;
    width: 50px;
}

.cutout-rock {
    right: -22px;
    bottom: 0;
    width: 46px;
}

@container (min-width: 640px) {
    .hero-scene-clip {
        overflow: visible;
        /* a BFC, so the scene's pull-up margin cannot collapse out of the hero */
        display: flow-root;
    }

    .hero-scene {
        width: 100%;
        margin-left: 0;
        /* 13.87% of the wrapper height == 8.03% of its width: lifts the canopy 40px above the card */
        margin-top: calc(-8.03% - 40px);
    }

    .hero-bird,
    .hero-cutout {
        display: block;
    }
}
</style>
