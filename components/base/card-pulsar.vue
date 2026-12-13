<script setup lang="ts">

// theme-aware pastels: see --fill-* in assets/css/main.css
const fills = ['var(--fill-1)', 'var(--fill-2)', 'var(--fill-3)', 'var(--fill-4)'];

const props = defineProps<{
    indexColor: number
}>();

const numIndex = computed(() => {
    if (props.indexColor >= fills.length) {
        return 0;
    }
    return props.indexColor;
});

// kept for the slot API used by pages/index.vue
const textStyle = 'text-bark';

</script>

<template>
    <div class="relative md:w-[48%] w-full md:max-w-[400px] h-max rounded-2xl">
        <div class="relative z-10 w-full rounded-2xl paper-card-raised"
            :style="{ backgroundColor: fills[numIndex] }">
            <slot :textStyle="textStyle"></slot>
        </div>
    </div>
</template>
