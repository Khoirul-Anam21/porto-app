<script setup lang="ts">

import { type Experience, type Skill, type ExperienceType } from '../stores/model-store';

const { status: exStatus, data: exData, execute: exExecute } = useLazyFetch("/api/experiences", { server: false });
const { status: skStatus, data: skData, execute: skExecute } = useLazyFetch("/api/skills", { server: false });

const experiences: Ref<Experience[] | null> = computed(() => Array.isArray(exData.value?.experiences) ? [...exData.value.experiences] : null);
const experience_types: Ref<ExperienceType[] | null> = computed(() => Array.isArray(exData.value?.types) ? [...exData.value.types] : null);
const skills: Ref<Skill[] | null> = computed(() => Array.isArray(skData.value) ? [...skData.value] : null);

const drawerOpen = ref(true)

// only the active theme's art is requested
const { isDark } = useTheme()
const skyArt = computed(() => (isDark.value ? '/images/theme/stars.webp' : '/images/theme/birds.webp'))
const pageRoot = ref<HTMLElement | null>(null)

usePageMotion(pageRoot, {
    intro: ['.experiences-title', '.experiences-subtitle'],
    reveal: ['.timeline-item'],
    ready: computed(() => exStatus.value === 'success'),
})

const getExperienceTypeById = (id: number) => {
    return experience_types.value?.find(type => type.id === id);
}

onMounted(() => {
    exExecute();
    skExecute();
});

</script>
<template>
    <section ref="pageRoot" class="relative flex flex-col page-content">
        <!-- `relative` so the skills drawer inside is as tall as this column
             and stops where the timeline does, instead of running the whole
             page height past the ground scene -->
        <div class="relative py-2 md:py-11 lg:py-16 min-w-0 transition-all duration-[400ms] ease-[cubic-bezier(0.4,0,0.2,1)]"
             :class="{ 'md:pr-[140px]': drawerOpen }">
            <div class="flex flex-col md:flex-row md:items-center h-max pb-4 px-2 md:pb-10">
                <!-- art stays on the left: the skill drawer owns the right edge -->
                <img class="exp-birds decor-img float-soft" :src="skyArt" alt="" width="233"
                    height="253" decoding="async" aria-hidden="true" />
                <div class="relative h-10 inline-flex w-max items-center mr-4">
                    <div class="w-28 h-1 bg-paper-edge"></div>
                    <BaseRoundDecor class="absolute right-0 border-4 border-paper scale-150" />
                </div>
                <div>
                    <h1 class="text-3xl sm:text-4xl md:text-5xl experiences-title">My Experiences</h1>
                    <p class="text-sm md:text-lg pt-2 experiences-subtitle">Experience is the best teacher</p>
                </div>
            </div>

            <BaseLoadState :status="exStatus" what="the experience timeline" :retry="exExecute" :rows="6" />
            <div v-if="exStatus === 'success'" class="px-2 md:px-14 lg:px-22">
                <ExperienceTimeline v-for="(item, index) in experiences?.sort((a, b) => b.sequence - a.sequence)"
                    :key="index" :experience="item" :experience_type="getExperienceTypeById(item.job_type)"
                    class="timeline-item" />
            </div>

            <MainSkillDrawer
                v-if="skills"
                :skills="skills"
                @toggle="drawerOpen = $event"
            />
        </div>

        <BaseGroundScene grass="/images/projects/grass.webp" :grass-w="308" :grass-h="194" :grass-width="230"
            align="left"
            :objects="[{ src: '/images/home/hero/backpack.webp', w: 257, h: 289, width: 100, x: 62 }]" />

    </section>
</template>

<style scoped>
.exp-birds {
    display: block;
    flex: none;
    width: 48px;
    height: auto;
    max-width: none;
    margin-bottom: 0.5rem;
    user-select: none;
}

@media (min-width: 768px) {
    .exp-birds {
        width: 80px;
        margin: 0 0.75rem 0 0;
    }
}
</style>
