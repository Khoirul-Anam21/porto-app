<script setup lang="ts">

import { type Education } from '../stores/model-store';

const { status, data, execute } = useLazyFetch("/api/educations", { server: false });

const educations: Ref<Education[] | null> = computed(() => Array.isArray(data.value) ? [...data.value] : null);

const pageRoot = ref<HTMLElement | null>(null)

usePageMotion(pageRoot, {
    // the desktop title is `rotate-180`, so it fades rather than being moved
    intro: [{ sel: '.educations-title', fade: true }, '.educations-subtitle'],
    reveal: ['.education-timeline-item'],
    ready: computed(() => status.value === 'success'),
})

// only the active theme's art is requested
const { isDark } = useTheme()
const groundObjects = computed(() => [
    { src: '/images/educations/school.webp', w: 245, h: 233, width: 120, x: 112 },
    { src: '/images/educations/books.webp', w: 250, h: 219, width: 90, x: 16 },
    {
        src: isDark.value ? '/images/theme/fireflies.webp' : '/images/theme/butterfly.webp',
        w: 229, h: 204, width: 40, x: 30, lift: 86, float: true,
    },
])

onMounted(() => {
    execute();
});

</script>

<template>
    <div ref="pageRoot" class="page-content">
        <section class="px-2 md:px-14 lg:px-24 py-4 sm:py-8 md:py-11 lg:py-16 flex md:gap-4">
            <div>
                <h1 :style="{ writingMode: 'vertical-rl' }" class="rotate-180 text-6xl hidden md:block educations-title">My Educations</h1>
            </div>
            <div class="flex-grow w-full h-auto min-w-0">
                <div class="flex items-center gap-2 flex-wrap w-full h-auto">
                    <h1 class="text-2xl sm:text-3xl block md:hidden educations-title">My Educations</h1>
                    <BaseRoundDecor class="my-2" />
                    <img class="edu-cap decor-img" src="/images/educations/grad-cap.webp" alt="" width="276"
                        height="200" decoding="async" aria-hidden="true" />
                </div>
                <BaseLoadState :status="status" what="the education timeline" :retry="execute" :rows="5" />
                <p v-if="status === 'success'" class="text-sm md:text-lg pt-2 educations-subtitle">Education is the key to unlock our potential</p>
                <div v-if="status === 'success'">
                    <EducationTimeline
                        v-for="(item, index) in educations?.sort((a, b) => b.sequence - a.sequence)" :key="index"
                        :education="item" class="education-timeline-item" />
                </div>
            </div>
        </section>

        <BaseGroundScene grass="/images/educations/grass.webp" :grass-w="268" :grass-h="178" :grass-width="260"
            align="right" :objects="groundObjects" />
    </div>
</template>

<style scoped>
/* in the heading row, so it takes its own space and never covers the title */
.edu-cap {
    display: block;
    flex: none;
    margin-left: auto;
    width: 66px;
    height: auto;
    max-width: none;
    user-select: none;
}

@media (min-width: 768px) {
    .edu-cap {
        width: 110px;
    }
}
</style>
