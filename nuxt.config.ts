// https://nuxt.com/docs/api/configuration/nuxt-config
// import tailwindcss from "@tailwindcss/vite";
export default defineNuxtConfig({
  compatibilityDate: "2025-07-01",
  devtools: {
    enabled: true
  },
  devServer: {
    host: "0.0.0.0",
    port: 3000
  },
  vite: {
    server: {
      allowedHosts: ['.localgate.net', '.remotegate.it']
    }
  },
  app: {
    baseURL: "/",
    head: {
      title: "catteGATE", // default fallback title,
      titleTemplate: "%s catteGATE",
      htmlAttrs: {
        lang: "it",
      },
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content: "catteGATE: i tuoi impianti remoti sempre con te.",
        },
        { name: "author", content: "Criotherm Zeta Plus; Giosuè Cattelan" },
        { name: "robots", content: "index, follow" },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: "/remotegate_favicon.ico" },
        { rel: "canonical", href: "https://remotegate.it" },
      ],
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },
  modules: [
    "@nuxt/ui",
    "@pinia/nuxt",
    'pinia-plugin-persistedstate/nuxt',
    "@vite-pwa/nuxt",
    "@nuxtjs/device",
    "@nuxtjs/google-fonts",
    'nuxt-particles',
    "@nuxt/image",
    "@nuxtjs/sitemap",
    "@nuxtjs/seo"
  ],
  css: [
    "~/assets/css/main.css",
    "~/assets/css/tailwind.css",
  ],
  site: {
    url: 'remotegate.it',
    name: 'catteGATE',
    description: "I tuoi impianti remoti, sempre con te.",
  },
  sitemap: {
    exclude: ['/mobilerouter/**', '/utenti/**', 'impianti/nuovo']
  },
  ui: {
    colorMode: true,
    fonts: false,
  },
  colorMode: {
    preference: 'light', // default value of $colorMode.preference
    fallback: 'light', // fallback value if not system preference found
  },
  googleFonts: {
    families: {
      Roboto: true,
    },
    download: process.env.NODE_ENV !== 'production'
  },
  particles: {
    mode: 'full', // 'full' | 'slim' | 'basic' | 'custom'
    lazy: true
  },
  icon: {
    serverBundle: {
      collections: ['ion', 'lucide']
    }
  },
  pwa: {
    registerType: "autoUpdate",
    devOptions: {
      enabled: false,
    },
    manifest: {
      name: "catteGATE",
      short_name: "catteGATE",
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
    SMTP_Host: process.env.SMTP_HOST,
    SMTP_Port: process.env.SMTP_PORT,
    SMTP_User: process.env.SMTP_USER,
    DATABASE_URL: process.env.DATABASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    NODE_ENV: process.env.NODE_ENV,

    public: {
      SMTP_Host: process.env.SMTP_HOST,
      SMTP_Port: process.env.SMTP_PORT,
      SMTP_User: process.env.SMTP_USER,
      DATABASE_URL: process.env.DATABASE_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      NODE_ENV: process.env.NODE_ENV,
      appMode: process.env.APP_MODE
    }
  },
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🔥 UNHANDLED REJECTION:', reason);
});
process.on('uncaughtException', err => {
  console.error('💥 UNCAUGHT EXCEPTION:', err);
});