<script setup lang="ts">
const { isDark, toggleTheme } = useTheme()

const route = useRoute()
const navEl = ref<HTMLElement | null>(null)

// keeps the current tab clear of the clipped overflow edge instead of
// leaving it (possibly) half-hidden behind the scroll boundary
const scrollActiveIntoView = () => {
  const active = navEl.value?.querySelector('[data-nav-active="true"]')
  active?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
}

onMounted(() => scrollActiveIntoView())
watch(() => route.path, () => nextTick(scrollActiveIntoView))
</script>

<template>
  <header class="relative bg-paper pt-2 flex items-end gap-1.5 sm:gap-2 pr-1.5 sm:pr-2">
    <div class="relative min-w-0 flex-1">
      <nav ref="navEl"
        class="flex flex-row items-end gap-1 sm:gap-2 overflow-x-auto whitespace-nowrap no-scrollbar px-2 sm:px-3 min-w-0">
        <BaseNavBtn name="About Me" route="/"/>
        <BaseNavBtn name="Projects" route="/projects"/>
        <BaseNavBtn name="Experiences & Skills" route="/experiences" />
        <BaseNavBtn name="Educations" route="/educations"/>
      </nav>
      <!-- edge fades, so a tab clipped by the scroll boundary reads as
           scrollable rather than cut off -->
      <div class="nav-fade nav-fade-left" aria-hidden="true"></div>
      <div class="nav-fade nav-fade-right" aria-hidden="true"></div>
    </div>

    <button type="button" class="theme-toggle" :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
      :aria-pressed="isDark" @click="toggleTheme()">
      <img class="theme-icon" :class="{ 'is-on': !isDark }" src="/images/theme/sun.webp" alt="" width="219"
        height="220" decoding="async" />
      <img class="theme-icon" :class="{ 'is-on': isDark }" src="/images/theme/moon.webp" alt="" width="219"
        height="220" decoding="async" />
    </button>
  </header>
</template>

<style scoped>
.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;  /* IE and Edge */
  scrollbar-width: none;  /* Firefox */
}

/* fades over the nav's own edges, not the toggle: they sit inside the
   flex-1 wrapper so they never cover it */
.nav-fade {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 14px;
  pointer-events: none;
  z-index: 1;
}

.nav-fade-left {
  left: 0;
  background: linear-gradient(90deg, rgb(var(--c-paper)), transparent);
}

.nav-fade-right {
  right: 0;
  background: linear-gradient(270deg, rgb(var(--c-paper)), transparent);
}

/* beside the tabs, never squeezed out by them */
.theme-toggle {
  position: relative;
  flex: none;
  display: block;
  width: 30px;
  height: 30px;
  margin-bottom: 2px;
  border-radius: 9999px;
  background: rgb(var(--c-paper-dark));
  border: 1px solid rgb(var(--c-paper-edge));
  box-shadow: var(--sh-paper);
  cursor: pointer;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.theme-toggle:hover {
  background: rgb(var(--c-paper-edge));
  transform: translateY(-1px);
}

/* the site-wide ring from main.css; only the offset differs, so the ring
   clears this button's own round edge */
.theme-toggle:focus-visible {
  outline-offset: 2px;
}

.theme-icon {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 17px;
  height: 17px;
  translate: -50% -50%;
  opacity: 0;
  transform: scale(0.6) rotate(-40deg);
  transition: opacity 0.35s ease, transform 0.35s ease;
}

.theme-icon.is-on {
  opacity: 1;
  transform: scale(1) rotate(0deg);
}

@media (min-width: 640px) {
  .theme-toggle {
    width: 40px;
    height: 40px;
  }

  .theme-icon {
    width: 24px;
    height: 24px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .theme-icon,
  .theme-toggle {
    transition: none;
  }
}
</style>
