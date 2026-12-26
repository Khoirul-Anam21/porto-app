<script setup lang="ts">
/* What the page shows while content is on its way, and when it never came.
   Before this, every page rendered a dot loader on `status !== 'success'`, so
   a failed request looked exactly like a slow one and spun forever. */

type Status = 'idle' | 'pending' | 'success' | 'error'

const props = withDefaults(defineProps<{
    status: Status
    /** what is missing, in the user's words: "projects", "the timeline" */
    what: string
    retry?: () => unknown
    /** skeleton shape: text lines, then a grid of card blocks */
    rows?: number
    cards?: number
}>(), { rows: 3, cards: 0 })

const retrying = ref(false)

const onRetry = async () => {
    if (!props.retry || retrying.value) return
    retrying.value = true
    try {
        await props.retry()
    } finally {
        retrying.value = false
    }
}

// varied widths so the block reads as text, not as a loading bar
const WIDTHS = ['92%', '78%', '85%', '64%', '88%']
</script>

<template>
    <div v-if="status === 'error'" class="load-error" role="alert">
        <p class="load-error-title">Can't load {{ what }} right now.</p>
        <p class="load-error-body">The server didn't answer. It may be waking up, which takes a few seconds.</p>
        <button v-if="retry" class="paper-btn load-error-btn" :disabled="retrying" @click="onRetry">
            {{ retrying ? 'Trying…' : 'Try again' }}
        </button>
    </div>

    <!-- a paper skeleton at the content's own shape, so nothing jumps when the
         data lands; `aria-hidden` because the live region below speaks for it -->
    <div v-else-if="status !== 'success'" class="load-skeleton">
        <p class="sr-only" role="status">Loading {{ what }}.</p>
        <div aria-hidden="true">
            <div v-for="n in rows" :key="`r${n}`" class="skel skel-line"
                :style="{ width: WIDTHS[(n - 1) % WIDTHS.length] }"></div>
            <div v-if="cards" class="skel-grid">
                <div v-for="n in cards" :key="`c${n}`" class="skel skel-card"></div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.load-error {
    padding: 1.25rem 0;
    max-width: 44ch;
}

.load-error-title {
    font-size: 1.125rem;
    color: rgb(var(--c-bark));
    margin-bottom: 0.25rem;
}

.load-error-body {
    font-size: 0.9375rem;
    color: rgb(var(--c-bark-light));
    margin-bottom: 0.875rem;
}

.load-error-btn {
    font-size: 0.9375rem;
}

.load-error-btn[disabled] {
    opacity: 0.6;
    cursor: default;
}

.load-skeleton {
    padding: 0.5rem 0;
}

/* torn-paper tone rather than the usual grey bar, so waiting still looks
   like this site */
.skel {
    background: rgb(var(--c-paper-dark));
    border: 1px solid rgb(var(--c-paper-edge));
    border-radius: 3px;
    position: relative;
    overflow: hidden;
}

.skel::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent, rgb(var(--c-paper) / 0.65), transparent);
    transform: translateX(-100%);
    animation: skel-sweep 1.6s ease-in-out infinite;
}

.skel-line {
    height: 0.875rem;
    margin-bottom: 0.625rem;
}

.skel-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    gap: 1rem;
    margin-top: 1.25rem;
}

.skel-card {
    height: 9rem;
    border-radius: 6px;
}

@keyframes skel-sweep {
    to {
        transform: translateX(100%);
    }
}

@media (prefers-reduced-motion: reduce) {
    .skel::after {
        animation: none;
    }
}
</style>
