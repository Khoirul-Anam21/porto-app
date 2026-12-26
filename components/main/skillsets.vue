<script setup lang="ts">

import { type Skill } from '../../stores/model-store';
import { usePreferredReducedMotion } from '@vueuse/core';

const props = defineProps<{
    skills: Skill[]
}>()

// the marquee loops forever, so it needs a stop that is not hover-only
// (hover reaches neither keyboard nor touch). Anyone who asked for less
// motion starts stopped.
const reduced = usePreferredReducedMotion()
const playing = ref(true)

onMounted(() => { if (reduced.value === 'reduce') playing.value = false })
watch(reduced, (v) => { playing.value = v !== 'reduce' })

</script>

<template>
    <section class="flex flex-col h-full min-h-0">
        <button type="button" class="marquee-toggle" :aria-pressed="!playing"
            :aria-label="playing ? 'Pause the scrolling skills list' : 'Play the scrolling skills list'"
            @click="playing = !playing">
            <Icon :name="playing ? 'ph:pause-fill' : 'ph:play-fill'" size="12" />
            <span>{{ playing ? 'Pause' : 'Play' }}</span>
        </button>

        <div class="flex gap-2 flex-1 min-h-0" :class="{ 'is-paused': !playing }">
            <div class="flex flex-col overflow-hidden space-y-2 h-full group">
                <div class="flex flex-col w-min gap-2 animate-loop-scroll-up group-hover:paused">
                    <BaseVerticalCard type="normal" v-for="(item, index) in props.skills" :key="index" :title="item.title" :icon-str="item.icon_url" />
                </div>
                <div class="marquee-echo flex flex-col w-min gap-2 animate-loop-scroll-up group-hover:paused" aria-hidden="true">
                    <BaseVerticalCard type="normal" v-for="(item, index) in props.skills" :key="index" :title="item.title" :icon-str="item.icon_url"  />
                </div>
            </div>
            <div class="flex flex-col overflow-hidden space-y-2 h-full group">
                <div class="flex flex-col w-min gap-2 animate-loop-scroll-down group-hover:paused">
                    <BaseVerticalCard type="reverse" v-for="(item, index) in props.skills" :key="index" :title="item.title" :icon-str="item.icon_url"/>
                </div>
                <div class="marquee-echo flex flex-col w-min gap-2 animate-loop-scroll-down group-hover:paused" aria-hidden="true">
                    <BaseVerticalCard type="reverse" v-for="(item, index) in props.skills" :key="index" :title="item.title" :icon-str="item.icon_url"/>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.marquee-toggle {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    align-self: flex-start;
    margin-bottom: 0.5rem;
    padding: 0.15rem 0.6rem;
    font-size: 11px;
    font-weight: 500;
    color: rgb(var(--c-bark));
    background: rgb(var(--c-paper-dark));
    border: 1px solid rgb(var(--c-paper-edge));
    border-radius: 9999px;
    box-shadow: var(--sh-paper);
}

.marquee-toggle:hover {
    background: rgb(var(--c-paper-edge));
}

/* the button stops the loop for everyone, hover or not */
.is-paused .animate-loop-scroll-up,
.is-paused .animate-loop-scroll-down {
    animation-play-state: paused;
}

/* a stopped marquee would otherwise show the second copy as duplicate
   content rather than as the seam of a loop */
.is-paused .marquee-echo {
    display: none;
}
</style>
