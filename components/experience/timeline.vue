<script setup lang="ts">

import { type Experience, type ExperienceType } from '../../stores/model-store';
import formatDate from '../../composables/useFormatDate';
import { getCurrentInstance } from "vue";

const props = defineProps<{
    experience: Experience,
    experience_type?: ExperienceType
}>()

const config = useRuntimeConfig()

const key = getCurrentInstance()?.vnode.key

const expanded = ref(false)
const detailRef = ref<HTMLElement | null>(null)
const isOverflowing = ref(false)

/** must match the `max-h-48` clamp on the detail below (12rem) */
const CLAMP_PX = 192

let observer: ResizeObserver | null = null

const measure = () => {
    const el = detailRef.value
    if (el) isOverflowing.value = el.scrollHeight > CLAMP_PX
}

onMounted(() => {
    const el = detailRef.value
    if (!el) return

    measure()

    // the detail is v-html, so its images land after this tick and reflow it
    el.querySelectorAll('img').forEach((img) => {
        if (!img.complete) img.addEventListener('load', measure, { once: true })
    })

    // and a narrower card re-wraps the text into a different height
    observer = new ResizeObserver(measure)
    observer.observe(el)
})

onBeforeUnmount(() => observer?.disconnect())

</script>

<template>
    <BaseTimeline class="h-auto" :key-index="key as number">
        <div class="py-5 px-3 sm:py-8 sm:px-5 md:px-10 space-y-3 sm:space-y-4">

            <section class="flex gap-2.5 sm:gap-3 md:gap-5">
                <div class="flex justify-center items-start md:items-center shrink-0">
                    <NuxtImg :src="`${config.public.experience_icon}`" alt=""
                        class="w-9 h-9 sm:w-12 sm:h-12 md:w-14 md:h-14" />
                </div>
                <div class="flex-grow min-w-0">
                    <p class="text-xs md:text-sm text-bark-light uppercase tracking-wide">{{ props.experience.company }}</p>
                    <h4 class="text-base sm:text-lg md:text-2xl font-bold mt-1 leading-snug break-words">{{ props.experience.position }}</h4>
                </div>
            </section>
            <section class="flex flex-wrap gap-2 md:gap-3 items-center">
                <span class="py-1.5 px-3 sm:px-4 bg-leaf-light/30 text-leaf-dark rounded-lg text-xs font-medium">{{ props.experience_type?.name }}</span>
                <span class="text-xs md:text-sm text-bark-light">{{ formatDate(props.experience.date_start) }} - {{
                    props.experience.date_end ? formatDate(props.experience.date_end) : 'Now' }}</span>
            </section>
            <section class="text-sm md:text-base relative min-w-0">
                <div ref="detailRef"
                    :class="[
                        'prose prose-sm sm:prose-base dark:prose-invert',
                        'prose-li:my-1 prose-p:my-2 prose-ul:my-2 prose-ol:my-2',
                        'prose-img:rounded-lg prose-img:w-[70%]',
                        'prose-headings:text-bark prose-p:text-bark-light',
                        'max-w-none',
                        !expanded && isOverflowing ? 'max-h-48 overflow-hidden' : ''
                    ]"
                    v-html="props.experience.job_detail">
                </div>
                <div v-if="isOverflowing"
                    class="sticky bottom-0 left-0 w-full h-16 bg-gradient-to-t from-paper via-paper/80 to-transparent flex items-end justify-center pb-2">
                    <button @click="expanded = !expanded"
                        class="text-xs md:text-sm font-semibold text-leaf-dark hover:text-leaf transition-colors">
                        {{ expanded ? '← Show less' : 'Show more →' }}
                    </button>
                </div>
            </section>
        </div>
    </BaseTimeline>
</template>
