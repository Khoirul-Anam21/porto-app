<script setup lang="ts">
</script>

<template>
  <header class="relative bg-paper pt-2">
    <nav class="flex flex-row items-end gap-1.5 sm:gap-2 overflow-x-auto whitespace-nowrap no-scrollbar px-3">
      <BaseNavBtn name="About Me" route="/"/>
      <BaseNavBtn name="Projects" route="/projects"/>
      <BaseNavBtn name="Experiences & Skills" route="/experiences" />
      <BaseNavBtn name="Educations" route="/educations"/>
    </nav>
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
</style>
