<script setup lang="ts">
import { type Project } from '~/stores/model-store';

const props = defineProps<{
    project: Project;
    projectTypes?: { id: number; name: string; icon_img: string }[];
}>();

const emit = defineEmits<{
    close: [];
}>();

const getProjectTypeName = (typeId: number) => {
    return props.projectTypes?.find(t => t.id === typeId)?.name || '';
};

const getProjectTypeIcon = (typeId: number) => {
    return props.projectTypes?.find(t => t.id === typeId)?.icon_img || '';
};
</script>

<template>
    <div class="project-detail-overlay" @click.self="emit('close')">
        <div class="project-detail-modal paper-card paper-card-raised">
            <!-- Header -->
            <div class="sticky top-0 z-10 bg-paper/95 backdrop-blur-sm border-b border-paper-edge p-4 sm:p-6">
                <div class="flex items-start justify-between gap-4">
                    <div class="flex items-center gap-3 min-w-0 flex-1">
                        <div v-if="getProjectTypeIcon(project.type)" class="w-10 h-10 shrink-0">
                            <NuxtImg :src="getProjectTypeIcon(project.type)" class="w-full h-full object-contain" />
                        </div>
                        <div class="min-w-0 flex-1">
                            <h2 class="text-xl sm:text-2xl md:text-3xl font-bold break-words">{{ project.title }}</h2>
                            <p v-if="getProjectTypeName(project.type)" class="text-sm text-bark-light mt-1">
                                {{ getProjectTypeName(project.type) }}
                            </p>
                        </div>
                    </div>
                    <button @click="emit('close')"
                        class="shrink-0 p-2 rounded-full hover:bg-paper-dark transition-colors cursor-pointer">
                        <Icon name="ph:x-bold" size="24" class="text-bark" />
                    </button>
                </div>
            </div>

            <!-- Content -->
            <div class="p-4 sm:p-6 md:p-8 overflow-y-auto max-h-[calc(100vh-120px)]">
                <!-- Description -->
                <div v-if="project.description" class="mb-6">
                    <p class="text-base sm:text-lg text-bark leading-relaxed">{{ project.description }}</p>
                </div>

                <!-- Tech Stacks -->
                <div v-if="project.skills_used && project.skills_used.length > 0" class="mb-6">
                    <h3 class="text-lg font-semibold text-bark mb-3">Tech Stacks</h3>
                    <div class="flex flex-wrap gap-2">
                        <span v-for="(skill, idx) in project.skills_used" :key="idx"
                            class="px-4 py-1.5 bg-leaf-light/30 text-leaf-dark rounded-full text-sm font-medium">
                            {{ skill.title }}
                        </span>
                    </div>
                </div>

                <!-- Detail Content -->
                <div v-if="project.detail" class="prose prose-neutral prose-sm sm:prose-base md:prose-lg max-w-none">
                    <div v-html="project.detail"
                        class="prose-li:my-0 prose-p:text-bark prose-p:text-base prose-li:text-sm prose-img:rounded-lg prose-img:w-full prose-h1:text-bark prose-h1:text-3xl prose-h2:text-bark prose-h2:text-2xl prose-h3:text-bark prose-h3:text-xl">
                    </div>
                </div>

                <!-- Images Gallery -->
                <div v-if="project.images && project.images.length > 0" class="mt-6">
                    <h3 class="text-lg font-semibold text-bark mb-3">Gallery</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div v-for="(img, idx) in project.images" :key="idx"
                            class="rounded-lg overflow-hidden bg-paper-dark">
                            <NuxtImg :src="img.directus_files_id" class="w-full h-auto object-cover" />
                        </div>
                    </div>
                </div>
            </div>

            <!-- Footer -->
            <div class="sticky bottom-0 bg-paper/95 backdrop-blur-sm border-t border-paper-edge p-4 sm:p-6">
                <div class="flex justify-end">
                    <BaseSmoothBtn @clicked="emit('close')">Close</BaseSmoothBtn>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.project-detail-overlay {
    position: fixed;
    inset: 0;
    z-index: 9999;
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    animation: fadeIn 0.2s ease-out;
}

.project-detail-modal {
    width: 100%;
    max-width: 900px;
    max-height: 90vh;
    height: auto;
    display: flex;
    flex-direction: column;
    border-radius: 1rem;
    overflow: hidden;
    animation: slideUp 0.3s ease-out;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes slideUp {
    from {
        opacity: 0;
        transform: translateY(20px) scale(0.98);
    }
    to {
        opacity: 1;
        transform: translateY(0) scale(1);
    }
}

/* Mobile: nearly full screen */
@media (max-width: 640px) {
    .project-detail-overlay {
        padding: 0;
    }
    
    .project-detail-modal {
        max-width: 100%;
        max-height: 100vh;
        height: 100vh;
        border-radius: 0;
    }
}
</style>
