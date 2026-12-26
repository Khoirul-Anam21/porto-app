import type { ComputedRef, Ref } from 'vue'

/** Nested overlays (the lightbox opens over the project popup) must not
 *  unlock the page when only the inner one closes. */
let locks = 0

/* The lock goes on the scrolling element, not on `body`. `body` here is as
   tall as its own content, so the viewport scroll lives on `html` and
   `overflow: hidden` on `body` clips nothing - the page behind kept
   scrolling with the popup open. */
const scroller = () => (document.scrollingElement as HTMLElement | null) ?? document.documentElement

const lockPage = () => {
    if (!import.meta.client) return
    if (locks++ === 0) scroller().style.overflow = 'hidden'
}

const unlockPage = () => {
    if (!import.meta.client) return
    if (locks > 0 && --locks === 0) scroller().style.overflow = ''
}

const FOCUSABLE = [
    'a[href]', 'button:not([disabled])', 'input:not([disabled])',
    'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])',
].join(',')

/**
 * Modal behaviour for an overlay: Escape closes it, focus moves inside and is
 * restored to whatever opened it, Tab is trapped, and the page behind is
 * locked. The same contract the profile sheet in `layouts/default.vue` already
 * implements by hand.
 *
 * `isModal` lets a panel be modal only at some widths - the skills drawer is a
 * plain disclosure on desktop and a modal over the page on mobile.
 */
export const useDialog = (
    panel: Ref<HTMLElement | null>,
    isOpen: Ref<boolean>,
    close: () => void,
    isModal: Ref<boolean> | ComputedRef<boolean> = computed(() => true),
) => {
    let returnFocusTo: HTMLElement | null = null
    let locked = false

    const focusables = () => Array.from(
        panel.value?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
    ).filter(el => el.offsetParent !== null || el === document.activeElement)

    const onKeydown = (e: KeyboardEvent) => {
        if (!isOpen.value || !isModal.value) return

        if (e.key === 'Escape') {
            e.preventDefault()
            close()
            return
        }

        if (e.key !== 'Tab') return

        const items = focusables()
        if (!items.length) return

        const first = items[0]
        const last = items[items.length - 1]
        const active = document.activeElement as HTMLElement | null

        // wrap, and pull focus back in if it has escaped the panel entirely
        if (e.shiftKey && (active === first || !panel.value?.contains(active))) {
            e.preventDefault()
            last.focus()
        } else if (!e.shiftKey && (active === last || !panel.value?.contains(active))) {
            e.preventDefault()
            first.focus()
        }
    }

    /** `restoreFocus` waits a tick: whatever opened the dialog is often hidden
     *  while it is open (the profile sheet's bar is `v-show`n away), and
     *  focusing a `display: none` element silently does nothing. */
    const release = async (restoreFocus = true) => {
        if (!locked) return
        locked = false
        unlockPage()
        const target = returnFocusTo
        returnFocusTo = null
        if (!restoreFocus || !target) return
        await nextTick()
        target.focus?.()
    }

    watch([isOpen, isModal], async ([open, modal]) => {
        if (open && modal) {
            if (locked) return
            locked = true
            returnFocusTo = document.activeElement as HTMLElement | null
            lockPage()
            await nextTick()
            focusables()[0]?.focus()
        } else {
            release()
        }
    })

    onMounted(() => window.addEventListener('keydown', onKeydown))

    onBeforeUnmount(() => {
        window.removeEventListener('keydown', onKeydown)
        // the component is going away, so only the page lock still matters
        release(false)
    })
}
