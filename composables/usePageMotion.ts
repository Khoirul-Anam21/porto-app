import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Ref } from 'vue'

/** `fade` means opacity only - for anything whose own CSS owns its transform
 *  (the vertical "My Educations" title is `rotate-180`) or anything sitting on
 *  an edge, where moving it would show the seam */
type MotionGroup = string | { sel: string; fade?: boolean }

type PageMotion = {
    /** dealt in together on mount, as one timeline, in the order given */
    intro?: MotionGroup[]
    /** revealed in batches as they scroll into view */
    reveal?: MotionGroup[]
    /** true once async content has rendered; reveals wait for it */
    ready?: Ref<boolean>
}

const split = (group: MotionGroup) =>
    typeof group === 'string' ? { sel: group, fade: false } : { fade: false, ...group }

/** Elements actually rendered right now. Several titles exist twice - once for
 *  desktop, once for mobile, the other `display: none` - and animating the
 *  hidden one would leave the visible one untouched. */
const shown = (root: HTMLElement | null, sel: string) =>
    gsap.utils.toArray<HTMLElement>(root?.querySelectorAll(sel) ?? [])
        .filter(el => el.offsetParent !== null || getComputedStyle(el).position === 'fixed')

/**
 * One page's motion.
 *
 * Everything is built inside a single `gsap.matchMedia()` scoped to the page
 * root, so selectors cannot reach other components and one `mm.revert()` on
 * unmount kills every tween and ScrollTrigger and puts the inline styles back.
 *
 * Motion is only ever built under `(prefers-reduced-motion: no-preference)`.
 * When someone asks for less motion the handler never runs, nothing is set to
 * `autoAlpha: 0`, and the page simply renders.
 */
export const usePageMotion = (root: Ref<HTMLElement | null>, page: PageMotion) => {
    let mm: gsap.MatchMedia | undefined
    let stopReady: (() => void) | undefined
    let refreshTimer: ReturnType<typeof setTimeout> | undefined

    const underMotion = (build: () => void) => {
        mm?.add('(prefers-reduced-motion: no-preference)', build, root.value ?? undefined)
    }

    /* Trigger positions are measured from a layout that Cloudinary images have
       not finished changing yet. The old code guessed with a fixed timeout; a
       refresh that lands too early leaves a card below the fold stranded at
       opacity 0 for good. Refresh when the images actually arrive instead. */
    const refreshSoon = () => {
        clearTimeout(refreshTimer)
        refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120)
    }

    const refreshOnImageLoad = () => {
        root.value?.querySelectorAll('img').forEach((img) => {
            if (img.complete) return
            img.addEventListener('load', refreshSoon, { once: true })
            img.addEventListener('error', refreshSoon, { once: true })
        })
        refreshSoon()
    }

    /* One timeline for the whole page opening, instead of a `gsap.from` per
       element. The page arrives as a single gesture, which is also the only
       un-prompted motion above the fold. */
    const buildIntro = () => {
        const tl = gsap.timeline({ defaults: { ease: 'power2.out' } })
        let at = 0

        for (const group of page.intro ?? []) {
            const { sel, fade } = split(group)
            const els = shown(root.value, sel)
            if (!els.length) continue

            tl.fromTo(els,
                fade ? { autoAlpha: 0 } : { autoAlpha: 0, y: 16 },
                fade
                    ? { autoAlpha: 1, duration: 0.5 }
                    : { autoAlpha: 1, y: 0, duration: 0.5, clearProps: 'transform' },
                at,
            )
            at += 0.08
        }
    }

    const buildReveal = () => {
        for (const group of page.reveal ?? []) {
            const { sel, fade } = split(group)
            const els = shown(root.value, sel)
            if (!els.length) continue

            /* a cut-out being laid down, not a generic rise: it drops the last
               few pixels and settles out of a slight lean. `back.out` gives it
               the small overshoot a piece of paper has when it lands. */
            const from = fade
                ? { autoAlpha: 0 }
                : { autoAlpha: 0, y: 22, rotate: (i: number) => (i % 2 ? 1.1 : -1.1) }
            const to = fade
                ? { autoAlpha: 1, duration: 0.6, ease: 'power1.out' }
                : { autoAlpha: 1, y: 0, rotate: 0, duration: 0.55, ease: 'back.out(1.4)' }

            gsap.set(els, from)

            // batch, so a row that scrolls in together reads as one gesture
            // rather than as per-card effects stacked up
            ScrollTrigger.batch(els, {
                start: 'top 88%',
                once: true,
                invalidateOnRefresh: true,
                onEnter: (batch) => gsap.to(batch, {
                    ...to,
                    stagger: 0.07,
                    overwrite: true,
                    clearProps: 'transform,visibility',
                }),
            })
        }
    }

    onMounted(() => {
        mm = gsap.matchMedia()
        underMotion(buildIntro)

        stopReady = watch(
            () => page.ready?.value ?? true,
            async (ready) => {
                if (!ready) return
                await nextTick()
                underMotion(buildReveal)
                refreshOnImageLoad()
                stopReady?.()
            },
            { immediate: true },
        )
    })

    onUnmounted(() => {
        stopReady?.()
        clearTimeout(refreshTimer)
        mm?.revert()
    })
}
