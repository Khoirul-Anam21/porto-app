<script setup lang="ts">

const props = defineProps<{
    data: {
        key: number
        name: string
    }[]
}>()

const emit = defineEmits(['updateCurrentOption'])

onMounted(() => {
    emit('updateCurrentOption', props.data[0].key);
})

// cut shape + tilt + tint cycle by index, not randomised, so the same
// chip always looks the same
const TILTS = [-1.2, 1.4, -0.8, 1.1];
const TINTS = ['var(--fill-1)', 'var(--fill-2)', 'var(--fill-3)', 'var(--fill-4)'];

</script>

<template>
    <div class="wrapper scroll-container relative whitespace-nowrap no-scrollbar">
        <div v-for="(item, index) in props.data" data-aos="fade-left" data-aos-duration="500"
            :data-aos-delay="index * 100" :key="index" class="option">
            <input :key="index" class="input" type="radio" name="btn" :value="item"
                @change="() => emit('updateCurrentOption', item.key)" :checked="index === 0">
            <div class="btn paper-chip" :data-shape="index % 3"
                :style="{ '--chip-tilt': `${TILTS[index % TILTS.length]}deg`, '--chip-tint': TINTS[index % TINTS.length] }">
                <span class="span">{{ item.name }}</span>
            </div>
        </div>
    </div>

</template>

<style scoped>
.scroll-container {
    overflow-x: auto;
    overflow-y: hidden;
    white-space: nowrap;
    cursor: grab;
    user-select: none;
    -webkit-overflow-scrolling: touch;
}

.grid-wrapper {
    display: flex;
    /* Allow items to flow horizontally */
    touch-action: pan-left pan-right;
    /* Allow drag for touchscreens */
}

.no-scrollbar::-webkit-scrollbar {
    display: none;
}

.no-scrollbar {
    -ms-overflow-style: none;
    /* IE and Edge */
    scrollbar-width: none;
    /* Firefox */
}

/* a loose row of small paper pieces, not a single pill track */
.wrapper {
    position: relative;
    width: 100%;
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 0.6rem;
    padding: 0.4rem 0.1rem;
}

.option {
    width: max-content;
    position: relative;
    flex-shrink: 0;
}

.input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    appearance: none;
    cursor: pointer;
    z-index: 1;
}

.span {
    font-size: 11px;
    white-space: nowrap;
}

@media (min-width: 640px) {
    .span {
        font-size: 13px;
    }
}

.input:checked+.btn {
    background: rgb(var(--c-leaf-dark));
    transform: rotate(0deg) scale(1.04);
}

.input:checked+.btn .span {
    /* --c-paper is light in light mode / dark in dark mode - the opposite
       of --c-leaf-dark's own swing - so this always reads against it */
    color: rgb(var(--c-paper));
}

@media (max-width: 639px) {
    .btn {
        --chip-tilt: 0deg;
    }
}

@media (prefers-reduced-motion: reduce) {
    .btn {
        transition: none;
    }
}
</style>