<script setup lang="ts">
import { type Project, type ProjectType } from '../../stores/model-store';
import VueEasyLightbox from 'vue-easy-lightbox';

const props = defineProps<{
    projects: Project[] | null
    projectTypes: ProjectType[] | null
}>();

const tabIndex = ref<number | null>(null);
const selectedProject = ref<Project | null>(null);

const lightboxVisible = ref(false);
const lightboxIndex = ref(0);

const cloudinaryThumb = (url: string) => {
    return url.replace('/upload/', '/upload/f_auto,q_auto,w_800/');
};

const openLightbox = (index: number) => {
    lightboxIndex.value = index;
    lightboxVisible.value = true;
};

const closeLightbox = () => {
    lightboxVisible.value = false;
};

const allCategoryForNav = {
    key: 0,
    name: "All",
}

const projectData = computed(() => {
    if (tabIndex.value === null) {
        return []
    }
    if (tabIndex.value === 0) {
        return props.projects ?? [];
    }
    return props.projects?.filter((project: Project) => project.type === tabIndex.value) ?? [];
})

const hasNoProjects = computed(() => {
    return tabIndex.value !== null && projectData.value.length === 0
})

// only categories that actually have a published project are worth a filter tab
const dataNav = computed(() => props.projectTypes
    ?.filter((projectType: ProjectType) => props.projects?.some((project: Project) => project.type === projectType.id))
    .map((projectType: ProjectType) => ({
        key: projectType.id,
        name: projectType.name,
    })))

const getIconFromProjectType = (typeId: number) => {
    return props.projectTypes?.filter((projectType: ProjectType) => projectType.id === typeId)[0]?.icon_img;
}

const updateOption = (key: number) => {
    tabIndex.value = key
}

// the API already orders by sort DESC, so array order already puts the
// highest-sort project first within each of these slices
const featuredProjects = computed(() => projectData.value.filter((project: Project) => project.featured).slice(0, 3))

const moreProjects = computed(() => {
    const featuredIds = new Set(featuredProjects.value.map((project: Project) => project.id))
    return projectData.value.filter((project: Project) => !featuredIds.has(project.id))
})

// responsive column count for the masonry - tracked in JS (not CSS columns)
// so cards can be dealt into columns in reading order
const viewportWidth = ref(1280);

const updateViewportWidth = () => {
    viewportWidth.value = window.innerWidth;
};

onMounted(() => {
    updateViewportWidth();
    window.addEventListener('resize', updateViewportWidth);
});

onBeforeUnmount(() => {
    window.removeEventListener('resize', updateViewportWidth);
});

const columnCount = computed(() => {
    if (viewportWidth.value < 640) return 1;
    if (viewportWidth.value < 1024) return 2;
    return 3;
})

const moreColumns = computed(() => {
    const columns: { project: Project, index: number }[][] = Array.from({ length: columnCount.value }, () => []);
    moreProjects.value.forEach((project: Project, index: number) => {
        columns[index % columnCount.value].push({ project, index });
    })
    return columns;
})

const openDetail = (project: Project) => {
    selectedProject.value = project;
    document.body.classList.add('no-scroll');
};

const closeDetail = () => {
    selectedProject.value = null;
    document.body.classList.remove('no-scroll');
};

</script>

<template>
    <section class="px-1 py-4">
        <span class="text-[8pt] md:hidden">Swipe >></span>
        <BaseOption :data="[allCategoryForNav, ...(dataNav ?? [])]" class="mb-4 projects-filters" @update-current-option="updateOption" />

        <!-- Featured -->
        <div v-if="featuredProjects.length" class="featured-section">
            <div class="featured-grid" :class="{ 'has-side': featuredProjects.length > 1 }">
                <div class="project-card-item">
                    <MainProjectCard :project="featuredProjects[0]" featured variant="large" :index="0"
                        @open="openDetail" />
                </div>
                <div v-if="featuredProjects.length > 1" class="featured-side">
                    <div v-for="(project, i) in featuredProjects.slice(1)" :key="project.id" class="project-card-item"
                        :class="{ 'offset-down': i === 1 }">
                        <MainProjectCard :project="project" featured variant="side" :index="i + 1"
                            @open="openDetail" />
                    </div>
                </div>
            </div>
        </div>

        <!-- More projects -->
        <div v-if="moreProjects.length" class="more-section">
            <h2 v-if="featuredProjects.length" class="more-title">More projects</h2>
            <div class="masonry">
                <div v-for="(column, ci) in moreColumns" :key="ci" class="masonry-col">
                    <div v-for="entry in column" :key="entry.project.id" class="project-card-item">
                        <MainProjectCard :project="entry.project" variant="grid" :index="entry.index"
                            @open="openDetail" />
                    </div>
                </div>
            </div>
        </div>

        <div v-if="hasNoProjects" class="paper-card paper-card-raised p-8 text-center">
            <div class="flex justify-center mb-4">
                <BaseKiwiLoader />
            </div>
            <p class="text-bark-light text-lg">No projects here yet...</p>
            <p class="text-bark-light/70 text-sm mt-2">This kiwi is still searching for projects!</p>
        </div>

        <!-- Project Detail Modal -->
        <Teleport to="body">
            <div v-if="selectedProject" class="project-detail-overlay" @click.self="closeDetail">
                <div class="project-detail-modal paper-card paper-card-raised">
                    <!-- Header -->
                    <div class="sticky top-0 z-10 bg-paper/95 backdrop-blur-sm border-b border-paper-edge p-4 sm:p-6">
                        <div class="flex items-start justify-between gap-4">
                            <div v-if="getIconFromProjectType(selectedProject.type)" class="w-10 h-10 shrink-0">
                                <NuxtImg :src="getIconFromProjectType(selectedProject.type)" class="w-full h-full object-contain" />
                            </div>
                            <div class="min-w-0 flex-1">
                                <h2 class="text-xl sm:text-2xl md:text-3xl font-bold break-words">{{ selectedProject.title }}</h2>
                            </div>
                            <button @click="closeDetail"
                                class="shrink-0 p-2 rounded-full hover:bg-paper-dark transition-colors cursor-pointer">
                                <Icon name="ph:x-bold" size="24" class="text-bark" />
                            </button>
                        </div>
                    </div>

                    <!-- Content -->
                    <div class="p-4 sm:p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-120px)]">
                        <div v-if="selectedProject.images && selectedProject.images.length > 0" class="mb-6">
                            <h3 class="text-lg font-semibold text-bark mb-3">Gallery</h3>
                            <div class="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                <button v-for="(image, idx) in selectedProject.images" :key="image.id"
                                    @click="openLightbox(idx)"
                                    class="aspect-square rounded-lg overflow-hidden border border-paper-edge shadow-paper cursor-pointer">
                                    <NuxtImg :src="cloudinaryThumb(image.file_url)" :alt="`${selectedProject.title} screenshot ${idx + 1}`"
                                        class="w-full h-full object-cover" loading="lazy" />
                                </button>
                            </div>
                        </div>
                        <div v-if="selectedProject.description" class="mb-6">
                            <p class="text-base sm:text-lg text-bark leading-relaxed">{{ selectedProject.description }}</p>
                        </div>
                        <div v-if="selectedProject.skills_used && selectedProject.skills_used.length > 0" class="mb-6">
                            <h3 class="text-lg font-semibold text-bark mb-3">Tech Stacks</h3>
                            <div class="flex flex-wrap gap-2">
                                <span v-for="(skill, idx) in selectedProject.skills_used" :key="idx"
                                    class="px-4 py-1.5 bg-leaf-light/30 text-leaf-dark rounded-full text-sm font-medium">
                                    {{ skill.title }}
                                </span>
                            </div>
                        </div>
                        <div v-if="selectedProject.detail" class="prose prose-neutral prose-sm sm:prose-base md:prose-lg max-w-none">
                            <div v-html="selectedProject.detail"
                                class="prose-li:my-0 prose-p:text-bark prose-p:text-base prose-li:text-sm prose-img:rounded-lg prose-img:w-full prose-h1:text-bark prose-h1:text-3xl prose-h2:text-bark prose-h2:text-2xl prose-h3:text-bark prose-h3:text-xl">
                            </div>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="sticky bottom-0 bg-paper/95 backdrop-blur-sm border-t border-paper-edge p-4 sm:p-6">
                        <div class="flex justify-end">
                            <button @click="closeDetail" class="comic-button">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        </Teleport>

        <Teleport to="body">
            <VueEasyLightbox v-if="selectedProject"
                :visible="lightboxVisible"
                :imgs="selectedProject.images?.map(img => img.file_url) ?? []"
                :index="lightboxIndex"
                @hide="closeLightbox" />
        </Teleport>
    </section>
</template>


<style scoped>
body.no-scroll {
    overflow: hidden;
    touch-action: none;
}

.comic-button {
    display: inline-block;
    padding: 8px 24px;
    font-size: 15px;
    text-align: center;
    text-decoration: none;
    color: white;
    background: linear-gradient(135deg, #6B8F3C 0%, #4A6B28 100%);
    border: none;
    border-radius: 9999px;
    box-shadow: 0 2px 8px rgba(107, 143, 60, 0.3);
    transition: all 0.2s ease;
    cursor: pointer;
}

.comic-button:hover {
    box-shadow: 0 4px 12px rgba(107, 143, 60, 0.4);
    transform: translateY(-1px);
}

.comic-button:active {
    transform: translateY(1px);
    box-shadow: 0 1px 4px rgba(107, 143, 60, 0.3);
}

.project-detail-overlay {
    position: fixed;
    inset: 0;
    /* Below vue-easy-lightbox's .vel-modal (z-index: 9998) so the
       lightbox renders above this modal instead of behind it. */
    z-index: 999;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    animation: fadeIn 0.2s ease-out;
}

.project-detail-modal {
    width: 100%;
    max-width: 900px;
    max-height: 90vh;
    height: auto;
    display: flex;
    flex-direction: column;
    border-radius: 1rem;
    overflow: hidden;
    animation: slideUp 0.3s ease-out;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes slideUp {
    from { opacity: 0; transform: translateY(20px) scale(0.98); }
    to { opacity: 1; transform: translateY(0) scale(1); }
}

@media (max-width: 640px) {
    .project-detail-overlay { padding: 0; }
    .project-detail-modal {
        max-width: 100%;
        max-height: 100vh;
        height: 100vh;
        border-radius: 0;
    }
}

/* ---------------------------------------------------------------------
   Featured section: large card on the left, up to two stacked on the
   right (the second offset further down). Collapses to one column, in
   DOM order (featured-main first), below the sm breakpoint.
   --------------------------------------------------------------------- */
.featured-section {
    margin-bottom: 2rem;
}

.featured-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 1.5rem;
}

@media (min-width: 640px) {
    .featured-grid.has-side {
        grid-template-columns: 1.3fr 1fr;
        align-items: start;
    }
}

.featured-side {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
}

@media (min-width: 640px) {
    .featured-side .offset-down {
        margin-top: 2rem;
    }
}

/* ---------------------------------------------------------------------
   More projects: an uneven masonry built from column arrays (cards are
   dealt into columns in turn) so DOM / reading order stays left to
   right, top to bottom - not CSS multi-column, which reorders content.
   --------------------------------------------------------------------- */
.more-title {
    font-size: 1.25rem;
    font-weight: 700;
    color: rgb(var(--c-bark));
    margin-bottom: 1rem;
}

.masonry {
    display: flex;
    align-items: flex-start;
    gap: 1.5rem;
}

.masonry-col {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    flex: 1 1 0;
    min-width: 0;
}
</style>
