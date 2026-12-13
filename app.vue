<script setup lang="ts">
import '~/assets/css/main.css'
import { Analytics } from '@vercel/analytics/nuxt';
import { SpeedInsights } from '@vercel/speed-insights/vue';

// one source of truth for light / dark (VueUse useDark, same storage key and
// html class that useColorMode would have used)
useTheme()

</script>



<template>
    <div class="scroll-smooth">
      <NuxtLayout>
        <Analytics />
        <SpeedInsights />
        <NuxtPage />  
      </NuxtLayout>
    </div>
</template>


