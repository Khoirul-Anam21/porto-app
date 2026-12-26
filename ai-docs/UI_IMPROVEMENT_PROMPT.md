# UI / UX / A11y improvement prompt

Audited 2026-12-26 against the running app (localhost + production), using the
`frontend-design` and `gsap-core` skills. Everything below was verified in the
browser, not inferred from the source.

---

## What is already good — do not touch

- **Colour contrast passes everywhere**, light and dark. Measured: specialty body
  6.56:1, profile facts 5.16:1, nav tabs 7.69:1, language chips 7.36:1, dark mode
  all ≥ 8:1. The `--c-bark-light` comment in `main.css` shows this was done on
  purpose. Leave the token values alone.
- The paper-cutout concept, the day/night diorama, the clip-path torn edges, the
  index-cycled (not random) tilts and tints. This is the identity. Keep it.
- `layouts/default.vue`'s mobile profile sheet is a **correct** dialog: role,
  `aria-modal`, Escape, focus move, focus restore, body lock, reduced-motion.
  It is the reference implementation for every other overlay in the app.
- Heading order is clean on every page (no h1→h3 skips).

---

# The prompt

> You are working on a Nuxt 3 paper-cutout portfolio. The visual concept —
> handmade paper diorama, day/night nature scene, torn edges, scissor-cut
> shapes — is settled and must be preserved exactly. Do not restyle, do not
> re-theme, do not introduce new colours or typefaces. Every change below is a
> repair or a sharpening of what is already there.
>
> Work in the order given. Groups 1 and 2 are defects. Group 3 is design
> judgement. Group 4 is motion.
>
> Before you start: `layouts/default.vue` already contains a correct accessible
> bottom-sheet dialog (role, aria-modal, Escape, focus move, focus restore, body
> scroll lock, reduced-motion). Reuse that pattern rather than inventing a new
> one; extract it into a composable if it ends up used three times.

## Group 1 — Broken behaviour (verified in the browser) — DONE 2026-12-26

All nine fixed and re-verified in the browser. Escape/focus/lock behaviour for
the three overlays now lives in `composables/useDialog.ts`. Two things found
while fixing, beyond what the audit said:

- The page lock has to go on the **scrolling element**, not `body`. `body` here
  is as tall as its content, so the viewport scroll lives on `html` and
  `overflow: hidden` on `body` clipped nothing. The profile sheet in
  `layouts/default.vue` had this bug too — the audit called that sheet correct
  on a read of the source, but its lock did not hold at runtime either. It now
  uses the same composable.
- Focus restore must wait a tick: the control that opened a dialog is often
  hidden while it is open (the sheet bar is `v-show`n away), and focusing a
  `display: none` element silently does nothing.

Note on measuring: `getComputedStyle(el).outline` is unreliable for focus rings
in Chrome — it reported a white UA ring even against an inline `!important`
author rule. Check focus rings from pixels, not computed style.


**1.1 The project popup's scroll lock does nothing.**
`components/main/project-list.vue` puts `body.no-scroll { overflow: hidden }`
inside `<style scoped>`. Vue compiles that to `body.no-scroll[data-v-0f621af8]`,
which can never match `<body>`. Proof: with the popup open, computed
`body` overflow is `visible` and `window.scrollBy(0,200)` scrolls the page
behind by 200px. Move the rule out of the scoped block, or set
`document.body.style.overflow` directly the way `layouts/default.vue` does.

**1.2 The project popup is not a dialog.**
Measured on the open popup: `role` = null, `aria-modal` = null, no accessible
name, `document.activeElement` is still the card button *behind* the overlay,
Escape does nothing, and Tab walks out of the popup into the page underneath.
Give it `role="dialog"`, `aria-modal="true"`, `aria-labelledby` pointing at the
project title, move focus to the close button on open, restore it to the card
that opened it on close, close on Escape, and trap Tab inside.

**1.3 The skills drawer has the same problem on mobile.**
`components/main/skill-drawer.vue` renders a full-screen backdrop plus an
`<aside>` with no `role`, no `aria-label`, no `aria-modal`, no Escape, no focus
handling. The toggle button has a `title` but no `aria-expanded` and no
`aria-controls`. On mobile it is a modal; make it behave like one. On desktop
it is a disclosure; `aria-expanded` + `aria-controls` is enough there.

**1.4 The focus ring is invisible on the main navigation and both primary buttons.**
Only three elements in the whole app define a focus style (`.theme-toggle`,
`.paper-stack`, `.about-details`). Everything else falls back to the UA default,
which resolves to a **white 3px outline** on the active nav tab, on "Get to know
me ↓" and on "Download CV" — white on the `#F8F4EC` paper page, i.e. invisible.
Tabbing through the home page shows no visible focus at all. Social links get a
1px orange ring, which is a third, inconsistent treatment.
Define one focus token and apply it globally, e.g.
`:focus-visible { outline: 2px solid rgb(var(--c-leaf)); outline-offset: 3px; }`
with a dark-mode variant, and keep the existing `.paper-stack` ring as the model.

**1.5 "Show more" on experience cards measures the wrong thing.**
`components/experience/timeline.vue` compares `scrollHeight > 160` but clamps
with `max-h-48` (192px), and measures once in `onMounted` — before the `v-html`
job detail's images have loaded and never again on resize. The button therefore
appears when nothing is hidden and hides when content is clipped. Measure
against the real clamp height, and re-measure with a `ResizeObserver`.

**1.6 Two placeholder routes are live and crawlable.**
`/indexx` returns 200 with "Coming Soon Hehe..." and `/about-me` returns 200 with
"This is About me". Delete `pages/indexx.vue` and `pages/about-me.vue`.

**1.7 No `<main>` landmark and no skip link.**
The page has `header`, `nav`, `footer` but no `main`. A keyboard user has to tab
through the whole nav and profile card on every page. Wrap the layout's content
`<section>` in `<main id="content">` and add a skip link as the first focusable
element — styled as a small piece of paper so it belongs to the concept.

**1.8 Decorative images announce their filenames.**
Four `<img>` on the home page have `alt` **unset** (not empty), so a screen
reader reads out hashes like `7e228bab-3258-…avif`. These are the specialty card
icons in `pages/index.vue` (`<NuxtImg :src="item.icon_img">`) and the experience
icon in `components/experience/timeline.vue`. They sit beside a heading that
already names the thing, so give them `alt=""`.

**1.9 Infinite content with no stop.**
The skills marquee runs `loop-scroll-up/down 60s linear infinite` and has **no**
`prefers-reduced-motion` rule — the global block in `main.css` only covers
`.float-soft`. Hover pauses it, which does not help keyboard or touch users.
Stop the animation under reduced motion and give it a real pause control.

## Group 2 — Motion, per the GSAP skill

**2.1 Reduced motion is ignored by almost every page animation.**
In `composables/usePageAnimations.ts` only `initHomeDecorAnimations` checks
`prefers-reduced-motion`. Every title, subtitle, filter row, specialty card,
language row, project card and timeline item still fades and slides for a user
who asked for less motion.
Wrap the whole composable in a single `gsap.matchMedia()` and give the
`reduceMotion` branch no movement — per the skill, `duration: 0` or skip the
tween entirely. One `mm.revert()` on unmount replaces all the ad-hoc cleanup.

**2.2 `gsap.from()` + ScrollTrigger can strand cards at `opacity: 0`.**
Every reveal uses `gsap.from(...)`, whose `immediateRender` sets opacity 0 at
once. The triggers are refreshed with a blind `setTimeout(..., 200)` while
Cloudinary images are still loading and shifting the layout. If a refresh lands
early, a card below the fold never reaches its start point and stays invisible
for good. Four cards were sitting at `opacity: 0` at the moment I measured —
below the fold, so legitimate that time, but the failure mode is one slow image
away. Use `gsap.fromTo()` so the end state is explicit, add
`invalidateOnRefresh: true`, and refresh on image load instead of on a timer.

**2.3 The entrance effect is the generic default the design skill warns about.**
Eighteen separate `gsap.from` calls, all `y: 20–40, opacity: 0, power2.out`,
fired per element on scroll across four pages. The skill is explicit: "fade-and-
slide-up entrances on each section ... read as AI-generated", and "a single
orchestrated moment lands better than scattered effects."
Spend the motion budget once per page instead. Replace the per-element loops
with **one `gsap.timeline()`** per page that deals the content in with a
`stagger`, and keep scroll-triggered reveals only where the content genuinely
continues past the fold. Then make the remaining motion *paper*: pieces should
settle like a cut-out being laid down — a small `rotation` off the card's own
`--tilt` plus a short `y`, `ease: "back.out(1.4)"` — not a generic rise.

**2.4 Two animation systems ship for one site.**
`nuxt-aos` is a module in `nuxt.config.ts` and is used by exactly three
components (`base/language.vue`, `base/option.vue`, `base/timeline.vue`), while
GSAP does everything else. AOS also brings its own motion vocabulary and its own
reduced-motion behaviour. Port those three to GSAP and drop `nuxt-aos`.

**2.5 Dead code.**
`composables/useScrollAnimations.ts` (120 lines) and
`composables/useNavAnimations.ts` (35 lines) are never imported anywhere.
Delete both.

**2.6 The nav tab shifts layout on hover.**
`components/base/nav-btn.vue` animates `pt-2 → pt-2.5` on hover, which reflows
the tab row. Per the GSAP skill, never animate layout properties when a
transform does the job: use `transform: translateY(-2px)`.

## Group 3 — Design judgement

**3.1 The Languages section says nothing.**
Each language renders as a green dash, a name, and four identical pills reading
Written / Read / Spoken / Listening. The pills carry no proficiency, so they are
decoration wearing the costume of data — exactly what the design skill means by
"structural devices encode information rather than decorate it". Either show the
actual level per skill, or cut the pills and state the level in words.

**3.2 The skills drawer makes the most scannable content the least readable.**
89 elements on the experiences page render with `writing-mode: vertical-rl`.
A recruiter's single highest-value list — the tech stack — is set sideways in
two opposing 60-second marquees inside a 140px rail, and on mobile the vertical
"DISCOVER SKILLS" tab overlaps the experience card. Keep the drawer and keep the
paper chips, but set the labels horizontally and let the drawer be a normal
scrollable panel. The marquee is motion spent on the wrong thing.

**3.3 The project popup opens on nine thumbnails.**
Gallery first, description and tech stack below the fold. A visitor's first
question is what the project *is*. Order it: title → summary → tech chips →
gallery → detail.

**3.4 Two of the design skill's named "template chrome" tells are on the page.**
`components/experience/timeline.vue` uses an all-caps tracked-out company name
as an eyebrow above every job title, and a `→` appended to "Show more". Set the
company in sentence case at its real size, and drop the arrow.

**3.5 The experiences page is unbalanced.**
The 140px skills rail runs the full height of the page while the experience
column ends much earlier, leaving a large empty block on the left. Let the
drawer's height follow the content, or move it inline once the content runs out.

**3.6 Loading and failure states.**
There is no error state anywhere. When `/api/main_content` returns 500 — which
it did on production during this audit, and does locally whenever the database
is asleep — the page shows a dot loader forever and About Me, Specialties and
Languages never appear. The visitor cannot tell the difference between slow and
broken. Add a failure state in the app's own voice: say what is missing and
offer a retry. Per the design skill, errors explain what happened and how to fix
it; they do not apologise and are never vague. While loading, prefer a paper
skeleton at the real content's shape over a centred spinner, so the page does
not jump when data lands.

## Group 4 — Interactivity worth adding (concept-first)

Only after the above. Each of these is one idea, not a kit:

- **Theme switch as the hero's single orchestrated moment.** The sun/moon swap
  is currently a CSS crossfade plus a sweep. Drive it with one
  `gsap.timeline()`: celestial body arcs out and the other arcs in, sky gradient
  interpolates, birds leave and fireflies arrive on a `stagger`. One timeline,
  reversible, reduced-motion aware. This is the page's memorable moment —
  spend the boldness here and keep everything else quiet.
- **Project card open/close with Flip.** The card already has a cover, a tint
  and a tilt. `gsap.registerPlugin(Flip)` and let the card *become* the popup
  instead of the popup fading in over it. This is motion answering a user
  action, which the design skill explicitly welcomes.
- **Pause control on anything that loops**, reachable by keyboard, as the
  concept's own small paper button.

---

## Server crash behind the 500s — FIXED 2026-12-26

The dev server died mid-audit with `[unhandledRejection] read ECONNRESET at
TCP.onStreamRead`, and production was serving 500s for `/api/main_content`.
Root cause, confirmed by reproduction against the real database:

`pg-pool` **removes** a client's `'error'` listener for as long as that client
is checked out (`_acquireClient`), and only restores it on release. A socket
reset in that window reaches an EventEmitter with no `'error'` listener and
takes the whole Node process down. `pool.on('error')` does not help — it only
ever sees clients sitting *idle* in the pool.

Measured, three reset windows, before the fix:

| window | listeners | outcome |
|---|---|---|
| idle in pool | 1 | survives (`pool.on('error')`) |
| checked out, query in flight | 0 | **process dies** |
| checked out, no query | 0 | **process dies** |

The in-flight case matters most: awaiting the query is *not* enough. The reset
rejects the query promise **and** separately makes the client emit `Connection
terminated unexpectedly`; the route's `catch` only sees the first.

Fix: `server/utils/database.ts` attaches an `'error'` listener for the whole
time a client is checked out and removes it before `release()`, so pg-pool's
own idle listener takes over cleanly. Same for the standalone Hyperdrive
client. After the fix all three windows survive, the route still gets its
rejection (so a visitor gets a 500 page instead of a dead site), and the pool
is immediately usable again.

Worth knowing: `SELECT pg_terminate_backend(pid)` does **not** reproduce this.
That is a graceful shutdown — Postgres sends a protocol-level error first, pg
routes it to the active query, and the process survives even unpatched. Only
an abrupt reset with no FIN (network drop, idle NAT timeout, Aiven killing the
TCP connection) hits the bug, which is what the `ECONNRESET` in the log was.

## Out of scope for this pass

Hosting: production runs on Render's free tier, so a cold visit shows Render's
own "Service waking up" interstitial for ~50s before the site renders at all,
and the site rate-limits to 429 under light use. No front-end change fixes that.

## Group 2 — Motion and GSAP — DONE 2026-12-26

All six done. Page motion is now one composable, `composables/usePageMotion.ts`:
a single `gsap.matchMedia()` scoped to the page root, so selectors cannot reach
other components and one `mm.revert()` on unmount kills every tween and
ScrollTrigger and restores the inline styles. Pages declare what moves:

```ts
usePageMotion(pageRoot, {
  intro: ['.projects-title', '.projects-subtitle', '.projects-filters'],
  reveal: ['.project-card-item'],
  ready: computed(() => status.value === 'success'),
})
```

- **2.1 reduced motion** — motion is built *only* under
  `(prefers-reduced-motion: no-preference)`. The handler simply never runs
  otherwise, so nothing is set to `autoAlpha: 0` and the page renders plainly.
  Verified by inverting the query: 0 of 8 elements hidden, no GSAP styles.
- **2.2 stranding** — `fromTo`/`set` + `ScrollTrigger.batch` with
  `invalidateOnRefresh`, and a refresh driven by actual image `load` events
  rather than the old fixed timeout.
- **2.3 one gesture per page** — the 18 near-identical `gsap.from` fade-ups are
  gone. Each page opens with one timeline; below the fold, `batch` reveals a
  row as a single staggered gesture with a slight lean and `back.out(1.4)`,
  so a card lands like a cut-out rather than rising like a generic card.
- **2.4 two animation systems** — `nuxt-aos` removed (module, config, and
  dependency; lockfile is bun, not npm). Its three components were all inside
  groups the page already reveals, so their per-chip animations just went away.
- **2.5 dead code** — `useScrollAnimations.ts`, `useNavAnimations.ts` and
  `usePageAnimations.ts` deleted.
- **2.6 nav hover** — `hover:pt-2.5` (reflows the tab row) → `hover:-translate-y-0.5`.

Found while doing it: the experiences page reveal had **never run**. It
targeted `.timeline-item`, and no element carried that class. Added it.

Note on measuring: GSAP start states apply synchronously but tweens need
`requestAnimationFrame`, which Chrome pauses in a background tab. A page
checked in a hidden tab shows every element frozen at `opacity: 0` and looks
exactly like stranding. Check motion with the tab in front.

## Group 3 — Design judgement — DONE 2026-12-26 (3.2 skipped by request)

**3.1 Languages.** Checked the database first: `languanges` stores only `name`
and `level_types`, and `level_types` holds the same four skill names for every
row. There was no proficiency data anywhere, so the eight pills could not be
filled in — they were cut. Each language now reads as a name plus a level in
words. The levels live in a `LEVELS` map at the top of
`components/base/language.vue`, marked EDIT HERE: that avoids a schema change
on the live Directus database, at the cost of this one fact living in code
rather than the CMS. A language with no entry there just shows its name.

**3.3 Project popup.** Body reordered to summary → tech chips → gallery →
detail, under the title that was already in the header.

**3.4 Template chrome.** The all-caps tracked-out company eyebrow is now
sentence case at `text-sm md:text-base`; "Show more →" / "← Show less" lost
their arrows.

**3.5 Experiences balance.** The drawer was `absolute h-full` inside the whole
page section, so it ran past the ground scene. It now lives inside the content
column, which carries the positioning context, so its height follows the
content; `min-h-[22rem]` keeps it from collapsing when the content is short.

**3.6 Loading and failure.** `components/base/load-state.vue` replaces the dot
loader on all four pages. On error it says what is missing and offers Try
again, which re-runs the fetch in place. While loading it draws a paper
skeleton at the content's shape, with a screen-reader `role="status"` and no
sweep under reduced motion. `components/main/wavy-loader.vue` deleted.

Found while testing this: a failed request could take the **whole page** down
before the error state got a chance to render. Every page did
`data.value ? [...data.value.projects] : null`, which throws on any payload
that is not the expected shape — the screen went to a raw 500 stack trace.
The six computeds now guard with `Array.isArray`.

Note on testing error states here: pointing a page at a non-existent
`/api/...` path does **not** simulate a failure. With `ssr: false` an unmatched
API path falls through to the SPA shell with a 200, so `status` is `'success'`
and you get the empty state. Make a real route throw instead.

Still open from this group: **3.2** (vertical skills marquee), skipped by
request, and all of Group 4.

## Group 4 — Interactivity — DONE 2026-12-26

**Theme switch as the hero's one orchestrated moment.** The swap was a CSS
crossfade with a per-kind transform and a sweep, all firing at once. It is now
a single GSAP timeline on the `<Transition>`'s JS hooks (`:css="false"`): the
old celestial body arcs down and off to one side, the new one rises
continuing the same turn, birds scatter and fireflies arrive on a stagger, and
the night gradient interpolates across the same 0.95s. Ownership is now
strictly split, so nothing animates the same property twice:

| what | owns |
|---|---|
| CSS keyframes on `.hero-piece-img` | the ambient loops |
| CSS `translate` on `.hero-piece` | pointer parallax |
| the GSAP timeline | the swap, and only while it runs (`clearProps` after) |

That meant deleting the `.scene-*` rules and dropping `transform`/`opacity`
from `.hero-piece`'s transition, which would have fought GSAP frame by frame.

A trap worth remembering: the sky gradient would not interpolate with a
`gsap.to`. `.dark .hero-sky { opacity: 1 }` flips the computed value the
instant the class lands, so the tween began at the value it was supposed to
finish on and the gradient snapped. `fromTo`, pinning the start, fixes it.
Measured ramp after the fix: 0.98 → 0.83 → 0.63 → 0.37 → 0.15 → 0.04 → 0.

**Project card opens with Flip.** `Flip.getState` on the clicked card's
`.paper-stack-front`, then `Flip.from` onto the popup's
`.project-detail-modal`, matched by `data-flip-id`; closing uses `Flip.fit`
back onto the same card. `scale: true`, because the popup's content is nothing
like the card's and animating width/height would re-wrap the text every frame;
the popup's own content fades in behind the move. The CSS `slideUp` on the
wrapper is gone — it would have compounded with the Flip.
Measured: the sheet starts at the card's exact 511x327 and grows to 619x577,
ending at `transform: none`. Closing shrinks back and releases the page lock.
Escape still restores focus to the card.

**Pause control for the hero.** The diorama drifts forever — clouds, birds,
glow, fireflies — so there is now a small paper button in its corner, keyboard
reachable, with `aria-pressed`. It uses `animation-play-state: paused`, so the
scene holds where it is instead of snapping back to the first frame. Under
reduced motion nothing loops, so the button hides. `aria-hidden` moved from
the whole hero onto the artwork, since a focusable control cannot sit inside
an `aria-hidden` subtree. The skills marquee already got the same treatment in
Group 1.

Checked the reduced-motion branch of all three by inverting the queries: the
swap and both Flip ends go instant, and the pause button disappears.

Note: the pause button is 26x26 CSS px. That clears WCAG 2.5.8 (24x24
minimum) but not the 44x44 of 2.5.5 (AAA).

### Correction to the theme swap — 2026-12-26

The first version of the swap shipped two defects, both found from the live
page rather than from reading the code.

**Pieces jumped to their intrinsic size.** The enter tweens ended with
`clearProps: 'all'`. That clears *every* inline style, not only the ones GSAP
wrote, and each `.hero-piece` carries its layout in Vue's `:style` binding -
`left`, `top`, `width`, `--depth`. After one swap the character rendered at
its image's natural 600px instead of 18.97% (~171px), and the stars and moon
likewise. `clearProps` now names exactly what GSAP writes:
`transform,translate,rotate,scale,opacity,visibility`. `translate` is in the
list because GSAP writes it next to `transform`, and that is the property the
pointer parallax lives on.

Worth noting for next time: a first check appeared to clear this, because
mid-swap there are two layers mounted and `querySelector` returned the
outgoing one, which still had its bindings. Count the layers before trusting
a single-element reading.

**The swap dropped frames.** Animating all nine pieces individually - the
902px landscape and the character among them - while the browser was also
mounting and decoding nine fresh `<img>` produced 80-170ms frames against an
18ms idle baseline. That stall is what reads as a blink; it is not a
brightness flash, and per-70ms opacity sampling missed it entirely.
Frame-level sampling found it.

An attempt to fix it by `decode()`-ing the incoming images before starting
made it worse (104-241ms frames) and was reverted. What worked was doing less
per frame: the **layer** carries the crossfade as a single opacity on a single
element, and GSAP now moves only the celestial body and the birds/fireflies -
the pieces that actually make the gesture. Measured after: max frame 20-24ms,
zero frames over 32ms on five of six swaps.

The lesson is the ordinary one - a crossfade of heavy images belongs on one
compositor-friendly property, and the orchestrated motion belongs on the few
small things the eye follows.
