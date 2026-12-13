<script setup lang="ts">
import { useStateStore } from '@/stores/index'

withDefaults(defineProps<{ compact?: boolean }>(), { compact: false })

const stateStore = useStateStore()

const age = computed(() => {
    const range = new Date(stateStore.currentDate.valueOf() - stateStore.birthDate.valueOf())
    return range.getUTCFullYear() - 1970
})

const downloadCV = () => {
    window.open('https://docs.google.com/document/d/1B09vjlvs6BRPIiXFsgUlOEos6JMNCoZjHxe3PVf8WVA/edit?usp=sharing', '_blank')
}

const facts = computed(() => [
    { icon: 'system-uicons:location', text: stateStore.address },
    { icon: 'ph:hand-heart-light', text: `${age.value} y.o` },
    { icon: 'fluent:games-20-regular', text: stateStore.hobby },
])

const socials = computed(() => [
    { href: stateStore.whatsapp_url, icon: 'mdi:whatsapp', label: 'WhatsApp' },
    { href: stateStore.linkedin_url, icon: 'mdi:linkedin', label: 'LinkedIn' },
    { href: stateStore.email_url, icon: 'mdi:email-outline', label: 'Email' },
    { href: stateStore.github_url, icon: 'mdi:github', label: 'GitHub' },
])

const scenery = [
    { file: 'bush-round', cls: 'strip-bush', w: 143, h: 88 },
    { file: 'shrub-leafy', cls: 'strip-shrub', w: 54, h: 88 },
    { file: 'flower-white', cls: 'strip-flower', w: 50, h: 50 },
]
</script>

<template>
    <div class="pb-root" :class="compact ? 'is-compact' : 'is-full'">
        <div class="pb-main">
            <div class="pb-photo-wrap">
                <NuxtImg class="pb-photo" format="webp"
                    src="https://res.cloudinary.com/dj8gvk6wr/image/upload/v1753718118/IMG_20250728_211241_oofgyx.jpg"
                    alt="Mohammad Khoirul Anam" />
                <MainPaperTechIcons :compact="compact" />
            </div>

            <p class="pb-name">{{ stateStore.name }}</p>
            <p class="pb-role">{{ stateStore.jobPosition }}</p>

            <div class="pb-divider"></div>

            <ul class="pb-facts">
                <li v-for="fact in facts" :key="fact.icon">
                    <Icon class="shrink-0" :name="fact.icon" size="20px" />
                    <span>{{ fact.text }}</span>
                </li>
            </ul>

            <button type="button" class="paper-btn pb-cv" @click="downloadCV">Download CV</button>

            <div class="pb-socials">
                <a v-for="social in socials" :key="social.label" :href="social.href" :aria-label="social.label"
                    class="pb-social" target="_blank" rel="noopener">
                    <Icon :name="social.icon" size="20px" />
                </a>
            </div>
        </div>

        <div v-if="!compact" class="pb-strip" aria-hidden="true">
            <img v-for="item in scenery" :key="item.file" :src="`/images/nature/extracted/${item.file}.webp`" alt=""
                :width="item.w" :height="item.h" decoding="async" :class="item.cls" />
        </div>
    </div>
</template>

<style scoped>
.pb-root {
    --photo: 130px;
    --stack: 0.85rem;
    display: flex;
    flex-direction: column;
    width: 100%;
}

.is-compact {
    --photo: 96px;
}

.pb-main {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    padding: 1.25rem 1rem 1.25rem;
}

.pb-photo-wrap {
    position: relative;
    width: 100%;
    /* room for the scattered icons on either side of the photo */
    height: calc(var(--photo) + 1.25rem);
    display: flex;
    align-items: center;
    justify-content: center;
}

.pb-photo {
    width: var(--photo);
    height: var(--photo);
    border-radius: 9999px;
    object-fit: cover;
    box-shadow: 0 2px 6px rgba(92, 64, 51, 0.18);
}

.pb-name {
    margin-top: var(--stack);
    font-size: 1.125rem;
    line-height: 1.3;
    font-weight: 600;
    text-align: center;
    color: rgb(var(--c-bark));
    overflow-wrap: anywhere;
}

.pb-role {
    margin-top: 0.2rem;
    font-size: 0.8125rem;
    line-height: 1.35;
    text-align: center;
    color: rgb(var(--c-bark-light));
    overflow-wrap: anywhere;
}

.pb-divider {
    width: 100%;
    margin: var(--stack) 0;
    border-top: 1px dashed rgb(var(--c-paper-edge));
}

.pb-facts {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
}

.pb-facts li {
    display: flex;
    gap: 0.6rem;
    align-items: flex-start;
    font-size: 0.875rem;
    line-height: 1.35;
    color: rgb(var(--c-bark-light));
    overflow-wrap: anywhere;
}

.pb-cv {
    width: 100%;
    margin-top: calc(var(--stack) + 0.15rem);
}

.pb-socials {
    width: 100%;
    margin-top: var(--stack);
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.5rem;
}

.pb-social {
    display: grid;
    place-items: center;
    height: 40px;
    border: 1px solid rgb(var(--c-paper-edge));
    border-radius: 0.75rem;
    color: rgb(var(--c-bark));
    background: transparent;
    transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.pb-social:hover {
    background: rgb(var(--c-paper-dark));
    border-color: rgb(var(--c-bark-light));
    transform: translateY(-1px);
}

/* scenery strip, flush with the card's bottom edge (the card clips it) */
.pb-strip {
    position: relative;
    height: 56px;
    width: 100%;
    pointer-events: none;
}

.pb-strip img {
    position: absolute;
    bottom: 0;
    height: auto;
    max-width: none;
    /* day artwork: knocked back at night */
    filter: var(--decor-filter);
}

.strip-bush { width: 130px; left: -8px; }
.strip-shrub { width: 46px; right: 28%; }
.strip-flower { width: 32px; right: 10px; }

/* short viewports: the sticky card still has to fit, so trim it down */
@media (max-height: 800px) {
    .is-full {
        --photo: 104px;
        --stack: 0.6rem;
    }

    .is-full .pb-main {
        padding: 0.9rem 1rem 1rem;
    }

    .is-full .pb-strip {
        display: none;
    }

    .is-full .pb-social {
        height: 36px;
    }
}
</style>
