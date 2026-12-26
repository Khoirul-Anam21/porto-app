<script setup lang="ts">
import { useStateStore } from '@/stores/index';
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useMediaQuery } from '@vueuse/core'

const isDesktop = useMediaQuery('(min-width: 768px)')

const route = useRoute()
// the home hero deliberately breaks out of the content card
const isHome = computed(() => route.path === '/')

const stateStore = useStateStore();

/* ---- mobile profile sheet ------------------------------------------------
   The collapsed bar has a fixed height, so the page's bottom margin never
   changes and nothing jumps when the sheet opens. */
const sheetOpen = ref(false)
const sheetPanelRef = ref<HTMLElement | null>(null)

/* the nav is sticky, so the browser's own #content jump can leave the top of
   the content under it; move focus ourselves and let scroll-margin do the rest */
const contentEl = ref<HTMLElement | null>(null)
const focusContent = () => contentEl.value?.focus()

const openSheet = () => { sheetOpen.value = true }
const closeSheet = () => { sheetOpen.value = false }

// Escape, focus trap, focus restore and the page lock, shared with the
// project popup and the skills drawer
useDialog(sheetPanelRef, sheetOpen, closeSheet)

// swipe down on the handle closes the sheet
let dragFrom: number | null = null
const onHandleDown = (e: PointerEvent) => {
    dragFrom = e.clientY
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
}
const onHandleMove = (e: PointerEvent) => {
    if (dragFrom !== null && e.clientY - dragFrom > 50) {
        dragFrom = null
        closeSheet()
    }
}
const onHandleUp = () => { dragFrom = null }

// close on navigation and as soon as the desktop layout takes over
watch(() => route.fullPath, closeSheet)
watch(isDesktop, (desktop) => { if (desktop) closeSheet() })

watch(stateStore.$state, (newV) => {
    if (!newV.socmedActive) {
        return
    }
    setTimeout(() => {
        if (stateStore.$state.socmedIndex === 5) {
            stateStore.$state.socmedIndex = 0
            return;
        }
        stateStore.$state.socmedIndex++
    }, 1000);
});
</script>

<template>
    <div class="layout-root">
        <a href="#content" class="skip-link" @click="focusContent">Skip to content</a>

        <!-- Layout -->
        <div class="relative paper-bg w-full h-max flex flex-col md:flex-row-reverse px-5 sm:px-24 md:px-8 lg:px-4 xl:px-24 py-6 sm:py-14 overflow-x-clip">
            <div class="content-col w-full min-w-0 flex flex-col justify-start gap-0">
                <section class="sticky top-0 z-50">
                    <MainNavList />
                </section>
                <main id="content" ref="contentEl" tabindex="-1"
                    class="relative flex-grow paper-card paper-card-raised paper-edge p-4 sm:p-6"
                    :class="isHome ? 'overflow-visible' : 'overflow-hidden'">
                    <slot></slot>
                </main>
                <footer
                    class="paper-card mt-5 p-4 flex items-center justify-center w-full transition-all duration-200">
                    <p class="text-xs md:text-sm italic text-bark-light">"Today is a Gift, That's Why It's Called the
                        Present"</p>
                </footer>
            </div>

            <!-- Profile, desktop -->
            <section v-if="isDesktop"
                class="relative md:sticky top-16 h-max md:basis-1/3 md:shrink-0 md:px-5 lg:basis-[315px] lg:min-w-0 lg:px-2 xl:basis-1/3 xl:px-5 z-40">
                <div class="profile-card paper-card paper-card-raised">
                    <MainProfileBody />
                </div>
            </section>
        </div>

        <!-- Profile, mobile bottom sheet. Kept outside the layout so nothing
             transformed breaks position: fixed. -->
        <template v-if="!isDesktop">
            <button v-show="!sheetOpen" type="button" class="sheet-bar" :aria-expanded="sheetOpen"
                aria-label="Open profile details" @click="openSheet">
                <span class="sheet-handle"></span>
                <span class="sheet-bar-row">
                    <NuxtImg class="sheet-bar-photo" format="webp"
                        src="https://res.cloudinary.com/dj8gvk6wr/image/upload/v1753718118/IMG_20250728_211241_oofgyx.jpg"
                        alt="" />
                    <span class="sheet-bar-name">{{ stateStore.name }}</span>
                    <Icon name="mage:chevron-up" size="1.25em" class="shrink-0 text-bark-light" />
                </span>
            </button>

            <Transition name="fade">
                <div v-if="sheetOpen" class="sheet-backdrop" @click="closeSheet"></div>
            </Transition>

            <Transition name="sheet">
                <div v-if="sheetOpen" ref="sheetPanelRef" class="sheet-panel" role="dialog" aria-modal="true"
                    aria-label="Profile details">
                    <div class="sheet-head" @pointerdown="onHandleDown" @pointermove="onHandleMove"
                        @pointerup="onHandleUp" @pointercancel="onHandleUp">
                        <span class="sheet-handle"></span>
                        <button type="button" class="sheet-close" aria-label="Close profile details"
                            @click="closeSheet">
                            <Icon name="mage:chevron-down" size="1.25em" />
                        </button>
                    </div>
                    <div class="sheet-body">
                        <MainProfileBody compact />
                    </div>
                </div>
            </Transition>
        </template>
    </div>
</template>

<style scoped>
.layout-root {
    /* the collapsed bar's height; the page reserves exactly this much */
    --sheet-bar-h: 76px;
}

/* a small piece of paper that only appears for the keyboard */
.skip-link {
    position: fixed;
    top: 0.5rem;
    left: 0.5rem;
    z-index: 100;
    padding: 0.5rem 1rem;
    font-size: 0.875rem;
    font-weight: 600;
    color: rgb(var(--c-bark));
    background: rgb(var(--c-paper));
    border: 1px solid rgb(var(--c-paper-edge));
    border-radius: 0.5rem;
    box-shadow: var(--sh-paper-md);
    transform: translateY(-150%);
    transition: transform 0.18s ease-out;
}

.skip-link:focus-visible {
    transform: translateY(0);
}

#content:focus {
    /* focused only to land the skip link; the ring would read as a selection */
    outline: none;
    scroll-margin-top: 4rem;
}

.content-col {
    margin-bottom: calc(var(--sheet-bar-h) + env(safe-area-inset-bottom, 0px));
}

@media (min-width: 768px) {
    .content-col {
        margin-bottom: 0;
    }
}

.profile-card {
    position: relative;
    width: 100%;
    overflow: hidden;
    border-radius: 1rem;
}

/* ---- mobile sheet ---- */

.sheet-bar {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 60;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.4rem;
    height: calc(var(--sheet-bar-h) + env(safe-area-inset-bottom, 0px));
    padding: 0.5rem 0.9rem calc(0.5rem + env(safe-area-inset-bottom, 0px));
    background: rgb(var(--c-paper));
    border-top: 1px solid rgb(var(--c-paper-edge));
    box-shadow: 0 -4px 14px var(--sheet-cast);
}

.sheet-bar-row {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    width: 100%;
    min-width: 0;
}

.sheet-bar-photo {
    width: 40px;
    height: 40px;
    border-radius: 9999px;
    object-fit: cover;
    flex: none;
    border: 2px solid rgb(var(--c-paper-edge));
}

.sheet-bar-name {
    flex: 1;
    min-width: 0;
    text-align: left;
    font-size: 0.9375rem;
    font-weight: 600;
    color: rgb(var(--c-bark));
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.sheet-handle {
    display: block;
    width: 2.5rem;
    height: 0.3rem;
    border-radius: 9999px;
    background: rgb(var(--c-paper-edge));
    flex: none;
}

.sheet-backdrop {
    position: fixed;
    inset: 0;
    z-index: 65;
    background: rgba(44, 45, 50, 0.45);
}

.sheet-panel {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 70;
    display: flex;
    flex-direction: column;
    max-height: 85dvh;
    background: rgb(var(--c-paper));
    border-radius: 1.25rem 1.25rem 0 0;
    box-shadow: 0 -10px 30px var(--sheet-cast-strong);
    padding-bottom: env(safe-area-inset-bottom, 0px);
}

.sheet-head {
    position: relative;
    flex: none;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.7rem 0 0.3rem;
    touch-action: none;
    cursor: grab;
}

.sheet-close {
    position: absolute;
    right: 0.75rem;
    top: 0.35rem;
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    border-radius: 9999px;
    background: rgb(var(--c-paper-dark));
    color: rgb(var(--c-bark));
}

.sheet-body {
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
}

.sheet-enter-active,
.sheet-leave-active {
    transition: transform 0.38s cubic-bezier(0.32, 0.72, 0, 1);
}

.sheet-enter-from,
.sheet-leave-to {
    transform: translateY(100%);
}

.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
    .sheet-enter-active,
    .sheet-leave-active,
    .fade-enter-active,
    .fade-leave-active {
        transition: none;
    }
}

.fill-mode-forward {
    animation-fill-mode: forwards;
}

.paper-bg {
    background-color: rgb(var(--c-page));
    background-image: var(--page-texture);
    width: 100%;
    height: max-content;
    transition: background-color 0.3s ease;
}
</style>
