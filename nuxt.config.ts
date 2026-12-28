// https://nuxt.com/docs/api/configuration/nuxt-config
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },
  css: ["./app/assets/css/main.css"],
  ssr: false,

  experimental: {
    appManifest: false,
  },

  app: {
    head: {
      link: [
        { rel: 'icon', type: 'image/webp', href: '/images/eid-afrik-logo.webp' },
        { rel: 'apple-touch-icon', href: '/images/eid-afrik-logo.webp' },
      ],
    },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  modules: ["@pinia/nuxt", "nuxt-toast"],
});