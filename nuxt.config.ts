// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

// True when building for Cloudflare (Pages CI sets CF_PAGES, or NITRO_PRESET is set locally)
const isCloudflareBuild =
  !!process.env.CF_PAGES || (process.env.NITRO_PRESET || '').startsWith('cloudflare')
const siteUrl = 'https://www.itsanam.my.id'
const siteTitle = 'Mohammad Khoirul Anam | Digital Effectiveness & Web Developer'
const siteDescription = 'I build web and payment systems that cut out the busywork.'
const ogImage = `${siteUrl}/og-image.jpg`

export default defineNuxtConfig({
  css: ['~/assets/css/main.css'],
  ssr: false,
  devtools: { enabled: true },
  // this app is ssr:false, so link crawlers (which do not run JS) only ever
  // see what is baked into the built index.html here, not anything rendered
  // client-side afterwards
  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: siteTitle,
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
      meta: [
        { name: 'description', content: siteDescription },
        { property: 'og:title', content: siteTitle },
        { property: 'og:description', content: siteDescription },
        { property: 'og:type', content: 'website' },
        { property: 'og:url', content: siteUrl },
        { property: 'og:image', content: ogImage },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: siteTitle },
        { name: 'twitter:description', content: siteDescription },
        { name: 'twitter:image', content: ogImage },
      ],
    },
  },
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  typescript: {
    typeCheck: false,
  },
  plugins: [],
  modules: [
    '@vueuse/nuxt',
    'nuxt-icon',
    '@pinia/nuxt',
    "@nuxt/image",
    "nuxt-aos",
    'nuxt-easy-lightbox',
    'nuxt-vitalizer',
  ],
  vitalizer: {
    disableStylesheets: 'entry',
    disablePrefetchLinks: true
  },
  aos: {
    disable: false,
    startEvent: 'DOMContentLoaded',
    initClassName: 'aos-init',
    animatedClassName: 'aos-animate',
    useClassNames: false,
    disableMutationObserver: false,
    debounceDelay: 50,
    throttleDelay: 99,
  },
  // Cloudflare Pages builds auto-detect the right Nitro preset. To build for
  // Cloudflare locally, run with NITRO_PRESET=cloudflare_pages. Other hosts
  // (Render, Vercel, nuxt dev) are unaffected by this block.
  nitro: {
    cloudflare: {
      // pg needs Node's net/tls, provided by the nodejs_compat flag
      nodeCompat: true,
    },
    // pg has an optional native-driver path that requires 'pg-native'. The
    // Cloudflare bundle can't leave it external, so point it at an empty stub.
    // Only applied for Cloudflare builds; Node builds keep pg external.
    alias: isCloudflareBuild
      ? { 'pg-native': fileURLToPath(new URL('./cloudflare/pg-native-stub.mjs', import.meta.url)) }
      : {},
  },
  runtimeConfig: {
    // Private keys that are only available server-side
    dbHost: process.env.DB_HOST,
    dbPort: process.env.DB_PORT,
    dbName: process.env.DB_NAME,
    dbUser: process.env.DB_USER,
    dbPassword: process.env.DB_PASSWORD,
    
    // Public keys that are exposed to the client
    public: {
      experience_icon: 'https://res.cloudinary.com/dj8gvk6wr/image/upload/v1750565223/directus/e152b968-e69a-4ffe-98e9-462259279d9a__7abd30a2f63f675625d6888e2ed9d65992751e3c.avif',
      education_icon: 'https://res.cloudinary.com/dj8gvk6wr/image/upload/v1750564668/directus/eba4f0dd-0e95-48f4-84c2-f5b52812bbbf__7abd30a2f63f675625d6888e2ed9d65992751e3c.avif'
      // If you need any public config, add here
    }
  },
  compatibilityDate: '2024-07-05',
})
