<script setup lang="ts">
const { isDark, toggleTheme } = useTheme()
</script>

<template>
  <header class="relative bg-paper pt-2 flex items-end gap-2 pr-2">
    <nav class="flex flex-row items-end gap-1.5 sm:gap-2 overflow-x-auto whitespace-nowrap no-scrollbar px-3 min-w-0 flex-1">
      <BaseNavBtn name="About Me" route="/"/>
      <BaseNavBtn name="Projects" route="/projects"/>
      <BaseNavBtn name="Experiences & Skills" route="/experiences" />
      <BaseNavBtn name="Educations" route="/educations"/>
    </nav>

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

/* beside the tabs, never squeezed out by them */
.theme-toggle {
  position: relative;
  flex: none;
  display: block;
  width: 34px;
  height: 34px;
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

.theme-toggle:focus-visible {
  outline: 2px solid rgb(var(--c-bark-light));
  outline-offset: 2px;
}

.theme-icon {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 20px;
  height: 20px;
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
