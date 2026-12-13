<script setup lang="ts">

const props = defineProps<{
    value: string
}>()

</script>
<template>
    <span class="comic-button px-6 py-1 text-[8pt] sm:text-[10pt] md:text-xs">{{ value }}</span>
</template>

<style scoped>
.comic-button {
    display: inline-block;
    text-align: center;
    text-decoration: none;
    color: rgb(var(--c-bark));
    background-color: rgb(var(--c-paper-dark));
    border: 1px solid rgb(var(--c-paper-edge));
    border-radius: 9999px;
    transition: all 0.2s ease;
}

.comic-button:hover {
    background-color: rgb(var(--c-paper-shadow));
}

</style>