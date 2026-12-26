<script setup lang="ts">

const props = defineProps<{
    name: string,
    route: string
}>();

const route = useRoute();

const params = computed(() => route.path);

</script>

<template>
    <NuxtLink :to="`${props.route}`" :data-nav-active="params === props.route ? 'true' : null"
        class="font-medium relative px-3 sm:px-4 rounded-t-xl rounded-b-none transition-all duration-200"
        :class="params === props.route
            ? 'bg-forest text-white pt-3 pb-2 shadow-paper-md'
            : 'bg-paper-dark text-bark pt-2 pb-2 hover:bg-paper-edge hover:-translate-y-0.5'">
        <p class="text-xs sm:text-sm md:text-base">
            {{ props.name }}
        </p>
    </NuxtLink>
</template>
