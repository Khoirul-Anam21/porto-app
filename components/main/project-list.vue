<script setup lang="ts">
import { type Project, type ProjectType } from '../../stores/model-store';
import VueEasyLightbox from 'vue-easy-lightbox';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';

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

// a torn-paper strip between Featured and More projects: a zigzag top
// edge and a zigzag bottom edge, out of phase, built from plain index
// math (no randomness) so it renders identically every time
const TORN_TEETH = 16;
const tornStripClipPath = computed(() => {
    const top: string[] = [];
    const bottom: string[] = [];
    for (let i = 0; i <= TORN_TEETH; i++) {
        const x = (i / TORN_TEETH) * 100;
        const topY = i % 2 === 0 ? 0 : 55;
        const bottomY = i % 2 === 0 ? 100 : 45;
        top.push(`${x}% ${topY}%`);
        bottom.unshift(`${x}% ${bottomY}%`);
    }
    return `polygon(${[...top, ...bottom].join(', ')})`;
});

// stagger each masonry column by a few pixels, cycled (not monotonic, so
// it still looks organic past 3 columns)
const COLUMN_STAGGER = [0, 16, 7, 24];
const columnStagger = (ci: number) => `${COLUMN_STAGGER[ci % COLUMN_STAGGER.length]}px`;

// the popup's own back sheet tint, cycled by project id so it stays the
// same every time a given project is opened
const MODAL_BACK_TINTS = ['var(--fill-3)', 'var(--fill-1)', 'var(--fill-4)', 'var(--fill-2)'];
const modalBackTint = computed(() => {
    if (!selectedProject.value) return MODAL_BACK_TINTS[0];
    return MODAL_BACK_TINTS[selectedProject.value.id % MODAL_BACK_TINTS.length];
});

const TECH_CHIP_TILTS = [-1.2, 1.4, -0.8, 1.1];
const TECH_CHIP_TINTS = ['var(--fill-1)', 'var(--fill-2)', 'var(--fill-3)', 'var(--fill-4)'];

/* The card becomes the popup, rather than the popup fading in on top of it:
   motion that answers what the visitor just did and shows where the panel
   came from. Flip measures the card sheet, then animates the popup sheet from
   that rectangle; closing fits it back onto the same card. Under reduced
   motion both ends are instant. */
const FLIP_ID = 'project-sheet';
const FLIP_EASE = 'power2.inOut';

const reducedMotion = () => import.meta.client
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** the sheet of the card for a given project, if it is still on the page */
const cardSheet = (project: Project | null) => project
    ? document.querySelector<HTMLElement>(`[data-project-id="${project.id}"] .paper-stack-front`)
    : null;

const modalSheet = () => document.querySelector<HTMLElement>('.project-detail-modal');

// a close already in flight must not be started twice, or by a second click
let closing = false;

const openDetail = async (project: Project) => {
    if (reducedMotion()) { selectedProject.value = project; return; }

    const card = cardSheet(project);
    // Flip matches the two sheets by this id; the card only needs it while
    // the state is being read
    if (card) card.dataset.flipId = FLIP_ID;
    const state = card ? Flip.getState(card) : null;

    selectedProject.value = project;
    await nextTick();

    const modal = modalSheet();
    if (!state || !modal) { if (card) delete card.dataset.flipId; return; }

    Flip.from(state, {
        targets: modal,
        duration: 0.45,
        ease: FLIP_EASE,
        // scale the sheet instead of reflowing it: the popup's content is
        // nothing like the card's, so animating width/height would re-wrap
        // the text on every frame
        scale: true,
        onComplete: () => { if (card) delete card.dataset.flipId; },
    });

    // the content is only readable at full size, so it arrives behind the move
    gsap.fromTo(modal.querySelectorAll('.project-detail-header, .project-detail-body > *'),
        { autoAlpha: 0, y: 8 },
        { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.04, delay: 0.22, ease: 'power2.out', clearProps: 'transform,opacity,visibility' });
};

const closeDetail = () => {
    const project = selectedProject.value;
    const modal = modalSheet();
    const card = cardSheet(project);

    // nothing to fly back to (reduced motion, or the card is filtered away)
    if (reducedMotion() || !modal || !card) { closing = false; selectedProject.value = null; return; }
    if (closing) return;
    closing = true;

    gsap.to('.project-detail-overlay', { autoAlpha: 0, duration: 0.38, ease: FLIP_EASE });
    Flip.fit(modal, card, {
        duration: 0.38,
        ease: FLIP_EASE,
        scale: true,
        onComplete: () => { closing = false; selectedProject.value = null; },
    });
};

// Escape, focus trap, focus restore and the page lock behind the popup
const detailPanel = ref<HTMLElement | null>(null);
const detailOpen = computed(() => selectedProject.value !== null);
// while the lightbox is up it owns the keyboard, so the popup stops trapping
const detailIsModal = computed(() => !lightboxVisible.value);
useDialog(detailPanel, detailOpen, closeDetail, detailIsModal);

</script>

<template>
    <section class="px-1 py-4">
        <span class="text-[8pt] md:hidden">Swipe >></span>
        <BaseOption :data="[allCategoryForNav, ...(dataNav ?? [])]" class="mb-4 projects-filters" @update-current-option="updateOption" />

        <!-- Featured -->
        <div v-if="featuredProjects.length" class="featured-section">
            <div class="featured-grid" :class="{ 'has-side': featuredProjects.length > 1 }">
                <div class="project-card-item" :data-project-id="featuredProjects[0].id">
                    <MainProjectCard :project="featuredProjects[0]" featured variant="large" :index="0"
                        @open="openDetail" />
                </div>
                <div v-if="featuredProjects.length > 1" class="featured-side">
                    <div v-for="(project, i) in featuredProjects.slice(1)" :key="project.id" class="project-card-item"
                        :data-project-id="project.id" :class="{ 'offset-down': i === 1 }">
                        <MainProjectCard :project="project" featured variant="side" :index="i + 1"
                            @open="openDetail" />
                    </div>
                </div>
            </div>
        </div>

        <!-- Torn strip divider -->
        <div v-if="featuredProjects.length && moreProjects.length" class="torn-strip"
            :style="{ clipPath: tornStripClipPath }"></div>

        <!-- More projects -->
        <div v-if="moreProjects.length" class="more-section">
            <h2 v-if="featuredProjects.length" class="more-title">More projects</h2>
            <div class="masonry">
                <div v-for="(column, ci) in moreColumns" :key="ci" class="masonry-col"
                    :style="{ marginTop: columnStagger(ci) }">
                    <div v-for="entry in column" :key="entry.project.id" class="project-card-item"
                        :data-project-id="entry.project.id">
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
                <div ref="detailPanel" class="project-detail-wrap" role="dialog" aria-modal="true"
                    aria-labelledby="project-detail-title">
                    <span class="project-detail-back" :style="{ background: modalBackTint }"></span>
                    <button class="paper-tab" @click="closeDetail" aria-label="Close project details">
                        <Icon name="ph:x-bold" size="18" />
                    </button>
                    <div class="project-detail-modal" data-flip-id="project-sheet">
                        <!-- Header -->
                        <div class="project-detail-header">
                            <div v-if="getIconFromProjectType(selectedProject.type)" class="w-10 h-10 shrink-0">
                                <NuxtImg :src="getIconFromProjectType(selectedProject.type)" alt=""
                                    class="w-full h-full object-contain" />
                            </div>
                            <h2 id="project-detail-title"
                                class="text-xl sm:text-2xl md:text-3xl font-bold break-words min-w-0 flex-1">{{ selectedProject.title }}</h2>
                        </div>

                        <!-- Content -->
                        <div class="project-detail-body p-4 sm:p-6 md:p-8 overflow-y-auto">
                            <div v-if="selectedProject.description" class="mb-6">
                                <p class="text-base sm:text-lg text-bark leading-relaxed">{{ selectedProject.description }}</p>
                            </div>
                            <div v-if="selectedProject.skills_used && selectedProject.skills_used.length > 0" class="mb-6">
                                <h3 class="text-lg font-semibold text-bark mb-3">Tech Stacks</h3>
                                <div class="flex flex-wrap gap-3">
                                    <span v-for="(skill, idx) in selectedProject.skills_used" :key="idx" class="paper-chip"
                                        :data-shape="idx % 3"
                                        :style="{ '--chip-tilt': `${TECH_CHIP_TILTS[idx % TECH_CHIP_TILTS.length]}deg`, '--chip-tint': TECH_CHIP_TINTS[idx % TECH_CHIP_TINTS.length] }">
                                        {{ skill.title }}
                                    </span>
                                </div>
                            </div>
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
                            <div v-if="selectedProject.detail" class="prose prose-neutral prose-sm sm:prose-base md:prose-lg max-w-none">
                                <div v-html="selectedProject.detail"
                                    class="prose-li:my-0 prose-p:text-bark prose-p:text-base prose-li:text-sm prose-img:rounded-lg prose-img:w-full prose-h1:text-bark prose-h1:text-3xl prose-h2:text-bark prose-h2:text-2xl prose-h3:text-bark prose-h3:text-xl">
                                </div>
                            </div>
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
/* the page behind is locked from useDialog: a `body` rule cannot live in a
   scoped block, where it would compile to `body.no-scroll[data-v-...]` */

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
    padding: 1.25rem 1rem;
    animation: fadeIn 0.2s ease-out;
}

/* the popup: a colored back sheet, a cream front sheet with an uneven
   (torn) top edge, and a small tab for the close button - same paper
   system as the cards, just at dialog scale. The shadow lives on this
   unclipped wrapper, never on the clipped sheets themselves. */
.project-detail-wrap {
    position: relative;
    width: 100%;
    max-width: 900px;
    /* no slideUp: Flip moves the sheet in from the card it was opened from,
       and a second entrance animation on the wrapper would compound with it */
    filter:
        drop-shadow(0 3px 3px var(--decor-cast))
        drop-shadow(0 16px 24px var(--decor-cast));
}

.project-detail-back {
    position: absolute;
    inset: 0;
    transform: translate(8px, 10px);
    clip-path: var(--paper-modal-top-cut);
}

.project-detail-modal {
    position: relative;
    width: 100%;
    max-height: 90vh;
    height: auto;
    display: flex;
    flex-direction: column;
    background: rgb(var(--c-paper));
    clip-path: var(--paper-modal-top-cut);
    overflow: hidden;
}

.project-detail-header {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    flex-shrink: 0;
    padding: 1.5rem 1.5rem 1rem;
}

.project-detail-body {
    flex: 1 1 auto;
    min-height: 0;
}

.paper-tab {
    position: absolute;
    top: -16px;
    right: 24px;
    z-index: 2;
    width: 40px;
    height: 36px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgb(var(--c-paper));
    color: rgb(var(--c-bark));
    clip-path: polygon(0% 100%, 0% 18%, 20% 0%, 80% 0%, 100% 18%, 100% 100%);
    filter: drop-shadow(0 3px 4px var(--decor-cast));
    cursor: pointer;
    transition: transform 0.15s ease-out;
}

.paper-tab:hover {
    transform: translateY(-2px);
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}


@media (max-width: 640px) {
    /* `vh` on a phone is the LARGE viewport - the height with the address bar
       hidden - so while the bar is showing, a 100vh sheet is taller than what
       you can actually see. The overlay centres it, the overflow splits top
       and bottom, and the title and close tab end up behind the browser
       chrome where no scrolling reaches them (centred flex overflow is
       unreachable). `dvh` follows the visible area as the bar comes and goes.
       Each `vh` line stays first as the fallback for browsers without dvh. */
    .project-detail-overlay {
        padding: 0;
        height: 100vh;
        height: 100dvh;
    }
    .project-detail-wrap {
        max-width: 100%;
        max-height: 100vh;
        max-height: 100dvh;
    }
    .project-detail-modal {
        max-height: 100vh;
        max-height: 100dvh;
        height: 100vh;
        height: 100dvh;
    }
    /* the tab would sit above the viewport on a full-screen sheet, so
       it moves inside the sheet instead - still always visible */
    .paper-tab {
        top: 10px;
        right: 12px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .project-detail-wrap,
    .paper-tab {
        transition: none;
        animation: none;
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

/* a torn strip of paper separating Featured from More projects */
.torn-strip {
    height: 18px;
    margin: 0 0 1.5rem;
    background: rgb(var(--c-paper-edge));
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
