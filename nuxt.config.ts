// https://nuxt.com/docs/api/configuration/nuxt-config
// import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  compatibilityDate: "2024-11-01",
  devtools: { enabled: true },
  devServer: {
    host: "0.0.0.0",
  },
  app: {
    baseURL: "/",
    head: {
      title: "Remotegate", // default fallback title
      htmlAttrs: {
        lang: "it",
      },
      link: [{ rel: "icon", type: "image/x-icon", href: "/logo.ico" }],
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },
  modules: [
    "@nuxt/ui",
    "@nuxt/icon",
    "@pinia/nuxt", // ✅ questo va bene
    // "shadcn-nuxt",
    "@vite-pwa/nuxt",
    "@nuxtjs/device"],
  css: [
    "~/assets/css/main.css",
    "~/assets/css/tailwind.css"],
  ui: {
    colorMode: true,
    fonts: false,
  },
  icon: {
    serverBundle: {
      collections: ['ion',]
    }
  },
  pwa: {
    registerType: "autoUpdate",
    devOptions: {
      enabled: true,
    },
    manifest: {
      name: "RemoteGATE",
      short_name: "RemoteGATE",
      start_url: "/",
      display: "standalone",
      background_color: "#ffffff",
      theme_color: "#649027",
      icons: [
        {
          src: "/images/icons/icon-192x192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          src: "/images/icons/icon-512x512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
    },
  },
  runtimeConfig: {
    SMTP_USER: process.env.SMTP_USER,
    SMTP_PASS: process.env.SMTP_PASS,
    public: {}
  },
});