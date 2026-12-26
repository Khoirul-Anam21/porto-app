<script setup lang="ts">
import { type Language } from '../../stores/model-store';

const props = defineProps<{
    language: Language
}>()

/* EDIT HERE to change what the site says about a language.
   Proficiency is not in the database: the `languanges` table stores only
   `name` and `level_types`, and `level_types` holds the same four skill names
   for every row, so the old chips carried no information at all. Keeping the
   levels here rather than adding a column avoids a schema change to the live
   Directus database; the cost is that this one fact lives in code, not the
   CMS. A language with no entry here simply shows its name. */
const LEVELS: Record<string, string> = {
    Indonesia: 'Native',
    English: 'Professional working proficiency',
}

const level = computed(() => LEVELS[props.language.name] ?? null)
</script>

<template>
    <div class="flex">
        <div class="w-12 h-2 my-3 mr-4 bg-leaf-light border-paper-edge border shrink-0"></div>
        <div class="min-w-0">
            <h3 class="text-2xl text-bark leading-tight">{{ props.language.name }}</h3>
            <p v-if="level" class="text-sm md:text-base text-bark-light mt-1">{{ level }}</p>
        </div>
    </div>
</template>
