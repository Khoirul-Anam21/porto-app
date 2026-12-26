<script setup lang="ts">

import { type Education, type Project, type ProjectType } from '../stores/model-store';

const { status, data, execute } = useLazyFetch("/api/projects", { server: false });

const contents: Ref<Project[] | null> = computed(() => Array.isArray(data.value?.projects) ? [...data.value.projects] : null);
const types: Ref<ProjectType[] | null> = computed(() => Array.isArray(data.value?.types) ? [...data.value.types] : null);

const pageRoot = ref<HTMLElement | null>(null)

usePageMotion(pageRoot, {
    intro: ['.projects-title', '.projects-subtitle', '.projects-filters'],
    reveal: ['.project-card-item'],
    ready: computed(() => status.value === 'success'),
})

onMounted(() => {
    execute();
});

</script>

<template>
  <div ref="pageRoot" class="page-content">
    <section class="px-2 sm:px-10 md:px-12 lg:px-20 pt-1 sm:pt-3 md:pt-5">
      <div class="title-row">
        <div class="title-col">
          <div class="flex gap-2 items-center pb-2 projects-title">
            <h1 class="text-2xl sm:text-4xl md:text-5xl">My Projects</h1>
            <BaseRoundDecor />
          </div>
          <p v-if="status === 'success'" class="text-sm sm:text-base md:text-lg projects-subtitle">Every task is a
            chance to learn and grow</p>
        </div>

        <!-- paper plane riding above the laptop, beside the title -->
        <div class="header-art" aria-hidden="true">
          <img class="art-plane decor-img float-soft" src="/images/projects/paper-plane.webp" alt="" width="254"
            height="198" decoding="async" />
          <img class="art-laptop decor-img" src="/images/projects/laptop.webp" alt="" width="328" height="262"
            decoding="async" />
        </div>
      </div>

      <BaseLoadState :status="status" what="the projects" :retry="execute" :rows="1" :cards="6" />
      <br class="hidden md:block">
      <MainProjectList v-if="status === 'success'" :projects="contents" :project-types="types" />
    </section>

    <BaseGroundScene grass="/images/projects/grass.webp" :grass-w="308" :grass-h="194" :grass-width="250" align="right"
      :objects="[{ src: '/images/projects/toolbox.webp', w: 234, h: 223, width: 110, x: 72 }]" />
  </div>
</template>


<style scoped>
/* the art takes its own space beside the heading, so it never covers text */
.title-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.title-col {
  flex: 1 1 auto;
  min-width: 0;
}

.header-art {
  position: relative;
  flex: none;
  width: 84px;
  /* room for the plane above the laptop */
  padding-top: 32px;
}

.art-laptop {
  display: block;
  width: 100%;
  height: auto;
}

.art-plane {
  position: absolute;
  top: 0;
  right: 2px;
  width: 36px;
  height: auto;
}

@media (min-width: 768px) {
  .header-art {
    width: 110px;
    padding-top: 42px;
  }

  .art-plane {
    right: 4px;
    width: 48px;
  }
}

@media (min-width: 1024px) {
  .header-art {
    width: 140px;
    padding-top: 52px;
  }

  .art-plane {
    width: 60px;
  }
}
</style>
