<script setup lang="ts">
import { useStateStore } from '@/stores/index';
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { useMediaQuery } from '@vueuse/core'

const isDesktop = useMediaQuery('(min-width: 768px)')

const route = useRoute()
// the home hero deliberately breaks out of the content card
const isHome = computed(() => route.path === '/')

const colorMode = useColorMode();
const stateStore = useStateStore();
const toggleDarkTheme = () => {
    if (colorMode.value === 'light') {
        colorMode.value = 'dark';
        return;
    }
    colorMode.value = 'light';
};

const isDark = computed(() => colorMode.value === 'dark');

/* ---- mobile profile sheet ------------------------------------------------
   The collapsed bar has a fixed height, so the page's bottom margin never
   changes and nothing jumps when the sheet opens. */
const sheetOpen = ref(false)
const sheetBarRef = ref<HTMLElement | null>(null)
const sheetCloseRef = ref<HTMLElement | null>(null)

const openSheet = () => { sheetOpen.value = true }
const closeSheet = () => { sheetOpen.value = false }

const onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && sheetOpen.value) closeSheet()
}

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

const setBodyLock = (locked: boolean) => {
    if (!import.meta.client) return
    document.body.style.overflow = locked ? 'hidden' : ''
}

watch(sheetOpen, async (open) => {
    setBodyLock(open)
    await nextTick()
    if (open) sheetCloseRef.value?.focus()
    else sheetBarRef.value?.focus()
})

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

onMounted(() => window.addEventListener('keydown', onKeydown))

onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown)
    setBodyLock(false)
})
</script>

<template>
    <div class="layout-root">
        <!-- Dark mode toggle -->
        <!-- <div class="fixed w-full z-50 top-1/3 right-0 bg-slate-400">
            <div @click="toggleDarkTheme"
                class="absolute top-1/2 left-0 w-24 h-24 rounded-full -translate-x-1/2 flex items-center justify-center side-btn shadow-lg cursor-pointer">
                <div class="flex justify-between w-full p-3"
                    :class="{ 'animate-rotate fill-mode-forward': isDark, 'animate-rotateback fill-mode-forward': !isDark }">
                    <Icon name="material-symbols:dark-mode-outline"
                        :class="{ 'rotate-180': !isDark, '-rotate-180': isDark }" size="28" />
                    <Icon name="material-symbols:light-mode-outline" size="28" />
                </div>
            </div>
        </div> -->

        <!-- Layout -->
        <div class="relative paper-bg w-full h-max flex flex-col md:flex-row-reverse px-5 sm:px-24 md:px-8 lg:px-4 xl:px-24 py-6 sm:py-14 overflow-x-clip">
            <div class="content-col w-full min-w-0 flex flex-col justify-start gap-0">
                <section class="sticky top-0 z-50">
                    <MainNavList />
                </section>
                <section class="relative flex-grow paper-card paper-card-raised paper-edge p-4 sm:p-6"
                    :class="isHome ? 'overflow-visible' : 'overflow-hidden'">
                    <slot></slot>
                </section>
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
            <button v-show="!sheetOpen" ref="sheetBarRef" type="button" class="sheet-bar" :aria-expanded="sheetOpen"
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
                <div v-if="sheetOpen" class="sheet-panel" role="dialog" aria-modal="true"
                    aria-label="Profile details">
                    <div class="sheet-head" @pointerdown="onHandleDown" @pointermove="onHandleMove"
                        @pointerup="onHandleUp" @pointercancel="onHandleUp">
                        <span class="sheet-handle"></span>
                        <button ref="sheetCloseRef" type="button" class="sheet-close" aria-label="Close profile details"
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
    background: #F8F4EC;
    border-top: 1px solid #D4C9B8;
    box-shadow: 0 -4px 14px rgba(92, 64, 51, 0.12);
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
    border: 2px solid #D4C9B8;
}

.sheet-bar-name {
    flex: 1;
    min-width: 0;
    text-align: left;
    font-size: 0.9375rem;
    font-weight: 600;
    color: #5C4033;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

.sheet-handle {
    display: block;
    width: 2.5rem;
    height: 0.3rem;
    border-radius: 9999px;
    background: #D4C9B8;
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
    background: #F8F4EC;
    border-radius: 1.25rem 1.25rem 0 0;
    box-shadow: 0 -10px 30px rgba(92, 64, 51, 0.22);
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
    background: #EDE8DE;
    color: #5C4033;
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
    background-color: #F8F4EC;
    background-image: 
        radial-gradient(circle at 20% 80%, rgba(107, 143, 60, 0.05) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(135, 206, 235, 0.05) 0%, transparent 50%),
        url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23d4c9b8' fill-opacity='0.15'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
    width: 100%;
    height: max-content;
}
</style>
