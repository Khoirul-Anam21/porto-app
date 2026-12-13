<script setup lang="ts">
const props = withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })

type Piece = {
    key: string
    /** path under /public/images */
    img?: string
    icon?: string
    tone?: 'leaf' | 'ember' | 'bark'
    left?: string
    right?: string
    top: string
    size: number
    rot: number
    delay: string
}

// fixed positions, so the scatter looks random but never moves between renders
const pieces: Piece[] = [
    { key: 'code', icon: 'mdi:code-tags', tone: 'leaf', left: '1%', top: '1%', size: 30, rot: -12, delay: '0s' },
    { key: 'laptop', img: 'projects/laptop', left: '0%', top: '43%', size: 46, rot: -7, delay: '.9s' },
    { key: 'gear', icon: 'mdi:cog', tone: 'bark', left: '6%', top: '80%', size: 28, rot: 14, delay: '1.7s' },
    { key: 'plane', img: 'projects/paper-plane', right: '1%', top: '3%', size: 36, rot: 13, delay: '.45s' },
    { key: 'database', icon: 'mdi:database', tone: 'ember', right: '0%', top: '42%', size: 28, rot: -9, delay: '1.3s' },
    { key: 'mug', img: 'tech/coffee-mug', right: '4%', top: '78%', size: 32, rot: 6, delay: '2.1s' },
]

const compactKeys = ['laptop', 'plane', 'code', 'mug']
const shown = computed(() => props.compact ? pieces.filter((p) => compactKeys.includes(p.key)) : pieces)
</script>

<template>
    <div class="paper-tech" aria-hidden="true">
        <span v-for="p in shown" :key="p.key" class="pti"
            :style="{ left: p.left, right: p.right, top: p.top, '--s': `${p.size}px`, '--d': p.delay }">
            <span class="pti-in" :style="{ transform: `rotate(${p.rot}deg)` }">
                <img v-if="p.img" :src="`/images/${p.img}.webp`" alt="" :width="p.size" :height="p.size"
                    decoding="async" />
                <Icon v-else :name="p.icon!" :size="`${p.size}px`" :class="`tone-${p.tone}`" />
            </span>
        </span>
    </div>
</template>

<style scoped>
.paper-tech {
    position: absolute;
    inset: 0;
    pointer-events: none;
}

.pti {
    position: absolute;
    display: block;
    width: var(--s);
    height: var(--s);
    animation: pti-float 6.5s ease-in-out infinite;
    animation-delay: var(--d);
}

.pti-in {
    display: block;
    width: 100%;
    height: 100%;
}

.pti img {
    display: block;
    width: 100%;
    height: auto;
    /* cut-out edge, then the shadow it casts on the card */
    filter:
        var(--decor-filter)
        drop-shadow(0 1px 0 rgb(var(--c-paper)))
        drop-shadow(0 3px 4px var(--decor-cast));
}

.pti :deep(svg) {
    display: block;
    width: 100%;
    height: 100%;
    filter:
        drop-shadow(1px 0 0 rgb(var(--c-paper))) drop-shadow(-1px 0 0 rgb(var(--c-paper)))
        drop-shadow(0 1px 0 rgb(var(--c-paper))) drop-shadow(0 -1px 0 rgb(var(--c-paper)))
        drop-shadow(0 3px 4px var(--decor-cast));
}

.tone-leaf { color: rgb(var(--c-leaf)); }
.tone-ember { color: #E8913A; }
.tone-bark { color: rgb(var(--c-bark)); }

@keyframes pti-float {
    0%, 100% { translate: 0 0; }
    50% { translate: 0 -3px; }
}

@media (prefers-reduced-motion: reduce) {
    .pti { animation: none; }
}
</style>
