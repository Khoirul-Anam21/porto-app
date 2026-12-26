<script setup lang="ts">
import { gsap } from 'gsap'

const { isDark } = useTheme()

const clip = ref<HTMLElement | null>(null)
const stage = ref<HTMLElement | null>(null)

/* The day/night swap is the page's one deliberate flourish, so it is a single
   timeline rather than a pile of CSS transitions: the old sky wheels out and
   the new one wheels in the same direction, birds scatter and fireflies
   arrive on a stagger, and the night gradient interpolates with them.

   Who owns what, so nothing animates the same property twice:
     - CSS keyframes on `.hero-piece-img`  -> the ambient loops
     - CSS `translate` on `.hero-piece`    -> pointer parallax
     - GSAP `transform`/opacity here       -> the swap, and only during it
   `clearProps` hands each piece back at the end. */
const SWAP = 0.95

/* Exactly the properties GSAP writes for these tweens - never 'all', which
   also strips Vue's `:style` (left / top / width / --depth) and leaves every
   piece at its image's intrinsic size. `translate` is in the list because
   GSAP writes it alongside `transform`, and that is the property the pointer
   parallax lives on. */
const CLEAR = 'transform,translate,rotate,scale,opacity,visibility'

const reduced = () => import.meta.client
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const running = new Set<gsap.core.Timeline>()

const skyEl = () => clip.value?.querySelector('.hero-sky') ?? null

const make = (done: () => void) => {
    const tl = gsap.timeline({
        onComplete: () => { running.delete(tl); done() },
    })
    running.add(tl)
    return tl
}

/** the swap runs after `isDark` has already flipped, so this is where we land */
const goingDark = () => isDark.value

const onLeave = (el: Element, done: () => void) => {
    if (reduced()) { done(); return }
    const q = gsap.utils.selector(el)
    const tl = make(done)
    const away = goingDark() ? 1 : -1

    /* The layer carries the crossfade as a whole - one opacity on one element,
       which the compositor can do - and GSAP moves only the few small pieces
       that make the gesture. Animating all nine individually, the 902px
       landscape among them, cost 80-170ms frames against an 18ms baseline and
       read as a blink. */
    tl.to(el, { autoAlpha: 0, duration: SWAP * 0.8, ease: 'power1.inOut' }, 0)
    // whatever is up there sets, arcing down and off to one side
    tl.to(q('.kind-celestial'), {
        xPercent: 24 * away, yPercent: 44, rotation: 14 * away,
        scale: 0.86, duration: SWAP * 0.8, ease: 'power2.in',
    }, 0)
    // the birds go first, one after another, not all at once
    tl.to(q('.kind-bird, .kind-bug'), {
        yPercent: -30, scale: 0.55,
        duration: SWAP * 0.45, stagger: 0.07, ease: 'power2.in',
    }, 0)
}

const onEnter = (el: Element, done: () => void) => {
    const sky = skyEl()
    if (reduced()) {
        if (sky) gsap.set(sky, { autoAlpha: goingDark() ? 1 : 0 })
        done()
        return
    }
    const q = gsap.utils.selector(el)
    const tl = make(done)
    const from = goingDark() ? -1 : 1

    /* fromTo, not to: `.dark .hero-sky` flips the computed opacity the instant
       the class lands, so a `to` would start from the value it is meant to
       finish on and the gradient would snap instead of interpolate */
    if (sky) tl.fromTo(sky,
        { autoAlpha: goingDark() ? 0 : 1 },
        { autoAlpha: goingDark() ? 1 : 0, duration: SWAP, ease: 'power1.inOut' }, 0)

    tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: SWAP * 0.8, ease: 'power1.inOut' }, 0)
    // and the other one rises, continuing the same turn
    tl.fromTo(q('.kind-celestial'), {
        xPercent: 24 * from, yPercent: 44, rotation: 14 * from, scale: 0.86,
    }, {
        xPercent: 0, yPercent: 0, rotation: 0, scale: 1,
        duration: SWAP, ease: 'back.out(1.2)', clearProps: CLEAR,
    }, SWAP * 0.12)
    tl.fromTo(q('.kind-bird, .kind-bug'), {
        scale: 0.45, autoAlpha: 0,
    }, {
        scale: 1, autoAlpha: 1, duration: SWAP * 0.55,
        stagger: 0.09, ease: 'back.out(1.6)', clearProps: CLEAR,
    }, SWAP * 0.42)
}

const stopAll = () => {
    running.forEach(tl => tl.kill())
    running.clear()
}

/* Pause/play for the ambient loops. The scene drifts forever, so there has to
   be a way to stop it that does not mean changing an OS setting. Under
   reduced motion the loops are already off and the button is hidden. */
const ambient = ref(true)

type Kind = 'celestial' | 'cloud' | 'bird' | 'stars' | 'tree' | 'ground' | 'character' | 'bug'

type Piece = {
    /** path under /public */
    src: string
    /** left / top / width as % of the 3163 x 1831 wrapper */
    left: number
    top: number
    width: number
    /** intrinsic size, for the width/height attributes */
    w: number
    h: number
    kind: Kind
    /** how far the piece rides the pointer: 0 is pinned, 1 is nearest */
    depth: number
    /** ambient loop length and phase */
    dur?: string
    delay?: string
    tag?: string
}

const GROUND: Pick<Piece, 'left' | 'top' | 'width' | 'w' | 'h' | 'kind' | 'depth'> = {
    left: 0, top: 13.87, width: 100, w: 3163, h: 1577, kind: 'ground', depth: 0,
}
// the character was cut out of each landscape, so it can move on its own
const CHARACTER: Pick<Piece, 'left' | 'top' | 'width' | 'w' | 'h' | 'kind' | 'depth'> = {
    left: 57.82, top: 52.27, width: 18.97, w: 600, h: 788, kind: 'character', depth: 0.3,
}

// back to front
const dayPieces: Piece[] = [
    { src: '/images/home/hero/sun', left: 60.29, top: 20.48, width: 13.53, w: 428, h: 429, kind: 'celestial', depth: 0.22, tag: 'sun', dur: '8s' },
    { src: '/images/home/hero/cloud-sun', left: 70, top: 22.17, width: 9.71, w: 307, h: 182, kind: 'cloud', depth: 0.4, dur: '26s', delay: '-4s' },
    { src: '/images/home/hero/cloud-left', left: 43.41, top: 40.36, width: 11.98, w: 379, h: 179, kind: 'cloud', depth: 0.52, dur: '34s', delay: '-16s' },
    { src: '/images/home/hero/bird-1', left: 44.51, top: 25.01, width: 4.24, w: 134, h: 64, kind: 'bird', depth: 0.58, dur: '24s', delay: '-3s' },
    { src: '/images/home/hero/bird-2', left: 49.75, top: 31.02, width: 3.38, w: 107, h: 45, kind: 'bird', depth: 0.66, dur: '30s', delay: '-17s' },
    { src: '/images/home/hero/pines-left', left: 0, top: 37.9, width: 9.74, w: 308, h: 744, kind: 'tree', depth: 0.12, dur: '11s' },
    { src: '/images/home/hero/landscape-no-character', ...GROUND },
    { src: '/images/home/hero/character', ...CHARACTER },
    { src: '/images/theme/butterfly', left: 43, top: 66.5, width: 3.8, w: 229, h: 204, kind: 'bug', depth: 0.85, dur: '17s', tag: 'fly' },
]

// the same wrapper at night. No birds: they are asleep
const nightPieces: Piece[] = [
    { src: '/images/home/hero-night/stars', left: 43.41, top: 25.12, width: 15.30, w: 484, h: 354, kind: 'stars', depth: 0.18, dur: '6s' },
    { src: '/images/home/hero-night/moon', left: 60.13, top: 20.37, width: 13.18, w: 417, h: 433, kind: 'celestial', depth: 0.22, tag: 'moon', dur: '9s' },
    { src: '/images/home/hero-night/cloud-sun', left: 69.93, top: 21.96, width: 10.37, w: 328, h: 187, kind: 'cloud', depth: 0.4, dur: '30s', delay: '-6s' },
    { src: '/images/home/hero-night/cloud-left', left: 43.38, top: 40.14, width: 12.11, w: 383, h: 185, kind: 'cloud', depth: 0.52, dur: '38s', delay: '-19s' },
    { src: '/images/home/hero-night/pines-left', left: 0, top: 37.90, width: 9.74, w: 308, h: 744, kind: 'tree', depth: 0.12, dur: '13s' },
    { src: '/images/home/hero-night/landscape-no-character', ...GROUND },
    { src: '/images/home/hero-night/character', ...CHARACTER },
    { src: '/images/theme/fireflies', left: 37.5, top: 69, width: 3.6, w: 229, h: 204, kind: 'bug', depth: 0.8, dur: '15s', tag: 'glow' },
    { src: '/images/theme/fireflies', left: 48.5, top: 76, width: 2.5, w: 229, h: 204, kind: 'bug', depth: 0.92, dur: '21s', delay: '-9s', tag: 'glow' },
]

const theme = computed(() => (isDark.value ? 'night' : 'day'))
const pieces = computed(() => (isDark.value ? nightPieces : dayPieces))

// bumping the key remounts the sweep, which replays its one-shot animation
const sweeps = ref(0)
watch(isDark, () => { sweeps.value += 1 })

/* ---- pointer parallax --------------------------------------------------
   Each piece rides the pointer by its own --depth. The offset goes on the
   `translate` property and the ambient loops on `transform`, so the two
   compose instead of fighting. A transition on `translate` does the easing. */
let frame = 0
let tx = 0
let ty = 0

const apply = () => {
    frame = 0
    stage.value?.style.setProperty('--px', `${(tx * -15).toFixed(2)}px`)
    stage.value?.style.setProperty('--py', `${(ty * -10).toFixed(2)}px`)
}

const onPointerMove = (e: PointerEvent) => {
    const el = clip.value
    if (!el) return
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) return

    // let it fall back to rest once the pointer is well clear of the hero
    const padX = r.width * 0.4
    const padY = r.height * 0.5
    const near = e.clientX > r.left - padX && e.clientX < r.right + padX
        && e.clientY > r.top - padY && e.clientY < r.bottom + padY

    const clamp = (v: number) => Math.max(-1, Math.min(1, v))
    tx = near ? clamp((e.clientX - (r.left + r.width / 2)) / (r.width / 2)) : 0
    ty = near ? clamp((e.clientY - (r.top + r.height / 2)) / (r.height / 2)) : 0
    if (!frame) frame = requestAnimationFrame(apply)
}

onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return
    window.addEventListener('pointermove', onPointerMove, { passive: true })
})

onBeforeUnmount(() => {
    window.removeEventListener('pointermove', onPointerMove)
    if (frame) cancelAnimationFrame(frame)
    stopAll()
})
</script>

<template>
    <!-- `aria-hidden` sits on the artwork, not on the whole block: the pause
         button below is real content and has to stay reachable -->
    <div ref="clip" class="hero-scene-clip" :class="{ 'is-still': !ambient }">
        <!-- night sky, fading into the card colour. Always mounted so the two
             skies can cross-fade; it costs no request -->
        <div class="hero-sky" aria-hidden="true"></div>

        <div ref="stage" class="hero-stage" aria-hidden="true">
            <!-- one layer per theme. Vue keeps the outgoing layer mounted for the
                 length of the transition, so day and night cross-fade; only the
                 active theme's images are ever left in the DOM -->
            <Transition :css="false" @enter="onEnter" @leave="onLeave">
                <div :key="theme" class="hero-layer">
                    <div v-for="(piece, i) in pieces" :key="i" class="hero-piece"
                        :class="[`kind-${piece.kind}`, piece.tag && `is-${piece.tag}`]" :style="{
                            left: `${piece.left}%`,
                            top: `${piece.top}%`,
                            width: `${piece.width}%`,
                            '--depth': piece.depth,
                            '--dur': piece.dur,
                            '--delay': piece.delay,
                        }">
                        <!-- the character sits up when pointed at, and breathes the rest of the time -->
                        <template v-if="piece.kind === 'character'">
                            <div class="hero-char">
                                <div class="hero-char-pose">
                                    <img class="hero-piece-img" :src="`${piece.src}.webp`" alt=""
                                        :width="piece.w" :height="piece.h" decoding="async" />
                                    <span class="hero-char-glow"></span>
                                </div>
                                <span class="hero-char-hit"></span>
                            </div>
                        </template>
                        <img v-else class="hero-piece-img" :src="`${piece.src}.webp`" alt=""
                            :width="piece.w" :height="piece.h" decoding="async" />
                    </div>
                </div>
            </Transition>

            <!-- a band of light crossing the scene as the sun and moon trade places -->
            <div v-if="sweeps" :key="sweeps" class="hero-sweep"></div>

            <!-- torn paper edge hiding the landscape's flat bottom -->
            <svg class="hero-torn" viewBox="0 0 1200 60" preserveAspectRatio="none" focusable="false">
                <path
                    d="M0,60 L0,33 L41,21 L96,37 L151,17 L211,33 L263,15 L321,30 L385,13 L451,31 L506,18 L571,34 L629,16 L691,32 L753,14 L816,30 L871,18 L931,33 L991,15 L1051,29 L1111,16 L1161,31 L1200,19 L1200,60 Z" />
            </svg>

            <!-- complete cut-outs, so the overflow past the card edge is never a straight cut -->
            <img class="hero-cutout cutout-bush decor-dim" src="/images/nature/extracted/bush-round.webp" alt=""
                width="143" height="88" decoding="async" />
            <img class="hero-cutout cutout-shrub decor-dim" src="/images/nature/extracted/shrub-leafy.webp" alt=""
                width="54" height="88" decoding="async" />
            <img class="hero-cutout cutout-rock decor-dim" src="/images/nature/extracted/rock-medium.webp" alt=""
                width="50" height="34" decoding="async" />
        </div>

        <button type="button" class="hero-pause" :aria-pressed="!ambient"
            :title="ambient ? 'Pause the scene' : 'Play the scene'"
            @click="ambient = !ambient">
            <Icon :name="ambient ? 'ph:pause-fill' : 'ph:play-fill'" size="13" />
            <span class="sr-only">{{ ambient ? 'Pause the moving scene' : 'Play the moving scene' }}</span>
        </button>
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

.hero-sky {
    position: absolute;
    inset: 0;
    z-index: 0;
    /* the hero is full-bleed, so these are the card's own top corners */
    border-radius: 1rem 1rem 0 0;
    background: linear-gradient(180deg, #151D2B 0%, #24354D 58%, rgb(var(--c-paper)) 100%);
    /* no transition: the swap timeline tweens this, and the rule below is the
       resting value for first paint and for reduced motion */
    opacity: 0;
}

.dark .hero-sky {
    opacity: 1;
}

.hero-stage {
    position: relative;
    aspect-ratio: 3163 / 1831;
    width: 160%;
    margin-left: -60%;
    animation: hero-intro 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

.hero-layer {
    position: absolute;
    inset: 0;
}

.hero-piece {
    position: absolute;
    /* pointer parallax; the ambient loops use `transform`, so they compose */
    translate: calc(var(--px, 0px) * var(--depth, 0)) calc(var(--py, 0px) * var(--depth, 0));
    /* only the parallax eases here: `transform` and `opacity` belong to the
       swap timeline, and a transition on them would fight it frame by frame */
    transition: translate 800ms cubic-bezier(0.22, 1, 0.36, 1);
}

.hero-piece-img {
    display: block;
    width: 100%;
    height: auto;
    max-width: none;
    user-select: none;
}

/* ---- ambient life ------------------------------------------------------ */

.kind-cloud .hero-piece-img {
    animation: cloud-drift var(--dur, 28s) ease-in-out var(--delay, 0s) infinite;
}

.kind-bird .hero-piece-img {
    animation: bird-fly var(--dur, 24s) linear var(--delay, 0s) infinite;
}

.kind-tree .hero-piece-img {
    transform-origin: 50% 100%;
    animation: sway var(--dur, 12s) ease-in-out infinite;
}

.kind-stars .hero-piece-img {
    animation: twinkle var(--dur, 6s) ease-in-out infinite;
}

.is-sun .hero-piece-img {
    animation: pulse-soft var(--dur, 8s) ease-in-out infinite;
}

.is-moon .hero-piece-img {
    animation: pulse-soft var(--dur, 9s) ease-in-out infinite;
}

/* the glow sits behind the image as its own blended halo, not a `filter:
   drop-shadow` on the image: a filter forces its own raster layer, which
   showed up as a visible rectangle over the night sky's gradient */
.kind-celestial {
    overflow: visible;
}

.kind-celestial::before {
    content: '';
    position: absolute;
    inset: -45%;
    z-index: -1;
    border-radius: 50%;
    mix-blend-mode: screen;
    pointer-events: none;
}

.is-sun::before {
    background: radial-gradient(closest-side, rgba(255, 214, 120, 0.4), rgba(255, 214, 120, 0.14) 55%, transparent 74%);
    animation: celestial-glow var(--dur, 8s) ease-in-out infinite;
}

.is-moon::before {
    background: radial-gradient(closest-side, rgba(255, 248, 222, 0.32), rgba(255, 248, 222, 0.12) 55%, transparent 74%);
    animation: celestial-glow var(--dur, 9s) ease-in-out infinite;
}

/* the butterfly wanders and beats its wings */
.is-fly .hero-piece-img {
    animation:
        bug-drift var(--dur, 16s) ease-in-out var(--delay, 0s) infinite,
        wing 0.42s ease-in-out infinite,
        bug-fade calc(var(--dur, 16s) / 2) ease-in-out var(--delay, 0s) infinite;
}

/* the fireflies wander and blink instead */
.is-glow .hero-piece-img {
    animation:
        bug-drift var(--dur, 16s) ease-in-out var(--delay, 0s) infinite,
        firefly-blink calc(var(--dur, 16s) / 5) ease-in-out var(--delay, 0s) infinite;
}

/* ---- the character ----------------------------------------------------- */

.hero-char {
    position: relative;
}

.hero-char-pose {
    position: relative;
    /* where he meets the rock, so a lean pivots from the seat */
    transform-origin: 46% 95%;
    transition: transform 620ms cubic-bezier(0.34, 1.28, 0.64, 1);
}

.hero-char .hero-piece-img {
    transform-origin: 50% 97%;
    animation: char-breathe 4.8s ease-in-out infinite;
}

/* the laptop lighting his face; much stronger once the sun is down */
.hero-char-glow {
    position: absolute;
    left: 4%;
    top: 24%;
    width: 64%;
    height: 42%;
    border-radius: 50%;
    background: radial-gradient(closest-side,
            rgba(255, 244, 208, 0.75),
            rgba(255, 233, 166, 0.28) 55%,
            transparent 74%);
    mix-blend-mode: screen;
    opacity: var(--glow, 0.16);
    animation: char-glow 5.4s ease-in-out infinite;
    pointer-events: none;
}

.dark .hero-char-glow {
    --glow: 0.55;
}

/* the only part of the scene that takes the pointer */
.hero-char-hit {
    position: absolute;
    inset: -8% -12% -4%;
    pointer-events: auto;
}

.hero-char:hover .hero-char-pose {
    transform: translateY(-1.1%) rotate(-0.85deg) scale(1.012);
}

.hero-char:hover .hero-char-glow {
    --glow: 0.3;
    animation-duration: 2.6s;
}

/* kept under 1 at the flicker's peak, so the face never blows out */
.dark .hero-char:hover .hero-char-glow {
    --glow: 0.72;
}

@media (hover: none) {
    .hero-char-hit {
        display: none;
    }
}

/* ---- day <-> night ----------------------------------------------------- */

/* The day/night swap has no CSS classes: `:css="false"` on the Transition
   hands enter and leave to the GSAP timeline in the script above. */

/* ---- fixed furniture --------------------------------------------------- */

.hero-sweep {
    position: absolute;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: linear-gradient(104deg,
            transparent 34%,
            rgba(255, 246, 219, 0.3) 50%,
            transparent 66%);
    animation: sweep 950ms ease-out both;
}

.dark .hero-sweep {
    background: linear-gradient(104deg,
            transparent 34%,
            rgba(190, 214, 255, 0.26) 50%,
            transparent 66%);
}

.hero-torn {
    position: absolute;
    left: 0;
    /* a few px past the stage's own edge: the landscape's bottom row (and the
       cutouts sitting on it) rounds to a slightly different pixel than this
       SVG does, so a hairline of it was showing past a flush 7%/-1px */
    bottom: -4px;
    z-index: 2;
    display: block;
    width: 100%;
    height: 9%;
}

.hero-torn path {
    fill: rgb(var(--c-paper));
}

.hero-cutout {
    position: absolute;
    z-index: 3;
    display: none;
    height: auto;
    max-width: none;
}

.cutout-bush {
    left: -28px;
    bottom: 1%;
    width: 130px;
    transform-origin: 50% 100%;
    animation: sway 9s ease-in-out infinite;
}

.cutout-shrub {
    right: -30px;
    bottom: 3%;
    width: 50px;
    transform-origin: 50% 100%;
    animation: sway 7.5s ease-in-out -3s infinite;
}

.cutout-rock {
    right: -22px;
    bottom: 0;
    width: 46px;
}

/* ---- keyframes --------------------------------------------------------- */

@keyframes sweep {
    0% { transform: translateX(-55%); opacity: 0; }
    30% { opacity: 1; }
    100% { transform: translateX(55%); opacity: 0; }
}

@keyframes hero-intro {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: none; }
}

@keyframes cloud-drift {
    0% { transform: translate(-16%, 0); }
    50% { transform: translate(16%, -9%); }
    100% { transform: translate(-16%, 0); }
}

@keyframes bird-fly {
    0% { transform: translate(-70%, 22%); opacity: 0; }
    8% { opacity: 0.95; }
    27% { transform: translate(50%, -28%); }
    52% { transform: translate(165%, 10%); }
    76% { transform: translate(280%, -32%); }
    92% { opacity: 0.95; }
    100% { transform: translate(400%, 12%); opacity: 0; }
}

@keyframes sway {
    0%, 100% { transform: rotate(-0.6deg); }
    50% { transform: rotate(0.6deg); }
}

@keyframes twinkle {
    0%, 100% { opacity: 0.7; }
    50% { opacity: 1; }
}

@keyframes pulse-soft {
    0%, 100% { scale: 1; }
    50% { scale: 1.028; }
}

@keyframes celestial-glow {
    0%, 100% { opacity: 0.65; }
    50% { opacity: 1; }
}

@keyframes bug-drift {
    0% { transform: translate(0, 0); }
    22% { transform: translate(85%, -60%); }
    45% { transform: translate(-20%, -105%); }
    68% { transform: translate(-95%, -42%); }
    85% { transform: translate(-40%, 12%); }
    100% { transform: translate(0, 0); }
}

@keyframes wing {
    0%, 100% { scale: 1 1; }
    50% { scale: 0.78 1; }
}

@keyframes bug-fade {
    0%, 100% { opacity: 0.74; }
    45% { opacity: 1; }
}

@keyframes firefly-blink {
    0%, 100% { opacity: 0.2; }
    35% { opacity: 1; }
    62% { opacity: 0.48; }
}

@keyframes char-breathe {
    0%, 100% { transform: translateY(0) scaleY(1); }
    50% { transform: translateY(-0.7%) scaleY(1.011); }
}

@keyframes char-glow {
    0%, 100% { opacity: var(--glow, 0.16); }
    42% { opacity: calc(var(--glow, 0.16) * 1.3); }
    68% { opacity: calc(var(--glow, 0.16) * 0.78); }
}

@container (min-width: 640px) {
    .hero-scene-clip {
        overflow: visible;
        /* a BFC, so the scene's pull-up margin cannot collapse out of the hero */
        display: flow-root;
    }

    .hero-stage {
        width: 100%;
        margin-left: 0;
        /* 13.87% of the wrapper height == 8.03% of its width: lifts the canopy 40px above the card */
        margin-top: calc(-8.03% - 40px);
    }

    .hero-cutout {
        display: block;
    }
}

@container (max-width: 639px) {
    .kind-bird {
        display: none;
    }

    .hero-char-hit {
        display: none;
    }
}

/* ---- pause control ----------------------------------------------------- */

/* the scene itself is `pointer-events: none`, so the button opts back in */
.hero-pause {
    position: absolute;
    right: 0.5rem;
    bottom: 0.9rem;
    z-index: 3;
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.65rem;
    height: 1.65rem;
    border-radius: 999px;
    color: rgb(var(--c-bark));
    background: rgb(var(--c-paper));
    border: 1px solid rgb(var(--c-paper-edge));
    box-shadow: 0 1px 3px var(--decor-cast);
    opacity: 0.55;
    transition: opacity 180ms ease, background-color 180ms ease;
}

.hero-pause:hover,
.hero-pause:focus-visible {
    opacity: 1;
    background: rgb(var(--c-paper-dark));
}

/* `animation-play-state` rather than `animation: none`: the scene holds
   wherever it is instead of snapping back to the first frame */
.is-still .hero-piece-img,
.is-still .kind-celestial::before,
.is-still .hero-char-glow,
.is-still .hero-cutout,
.is-still .hero-stage {
    animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
    .hero-stage,
    .hero-piece-img,
    .hero-char-glow,
    .kind-celestial::before,
    .hero-cutout,
    .hero-sweep {
        animation: none !important;
    }

    .hero-sweep,
    .hero-pause {
        display: none;
    }

    .hero-piece,
    .hero-char-pose,
    .hero-sky {
        transition: none;
    }

    .hero-char:hover .hero-char-pose {
        transform: none;
    }
}
</style>
