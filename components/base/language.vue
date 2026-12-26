<script setup lang="ts">
import { type Language } from '../../stores/model-store';

const props = defineProps<{
    language: Language
}>()

</script>

<template>
    <div class="flex ">
        <div class="w-12 h-2 my-3 mr-4 bg-leaf-light border-paper-edge border"></div>
        <div class="space-y-2">
            <h3 class="text-2xl text-bark">{{ props.language.name }}</h3>
            <!-- the whole .language-item row is revealed by usePageMotion, so
                 the chips do not animate separately -->
            <BaseChip class="mr-3 flex flex-wrap" v-for="(item, index) in JSON.parse(language.level_types)"
                :key="index" :value="item"></BaseChip>
        </div>
    </div>
</template>