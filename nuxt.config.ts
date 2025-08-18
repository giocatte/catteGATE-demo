// https://nuxt.com/docs/api/configuration/nuxt-config
// import tailwindcss from "@tailwindcss/vite";
import { execSync } from 'node:child_process';
let version = 'v2.0.0'
try {
  version = execSync('git describe --tags --abbrev=0').toString().trim()
} catch (error) {
  console.warn('⚠️ Nessun tag trovato, uso versione di default:', version)
}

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
      title: "RemoteGATE", // default fallback title
      htmlAttrs: {
        lang: "it",
      },
      link: [{ rel: "icon", type: "image/x-icon", href: "/remotegate_favicon.ico" }],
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
    "@nuxt/image"
  ],
  css: [
    "~/assets/css/main.css",
    "~/assets/css/tailwind.css",
  ],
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
      collections: ['ion', 'lucide', 'eos-icons']
    }
  },
  pwa: {
    registerType: "autoUpdate",
    devOptions: {
      enabled: false,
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
    SMTP_Host: process.env.SMTP_HOST,
    SMTP_Port: process.env.SMTP_PORT,
    SMTP_User: process.env.SMTP_USER,
    DATABASE_URL: process.env.DATABASE_URL,
    PUBLIC_BASE_URL: process.env.PUBLIC_BASE_URL,
    JWT_SECRET: process.env.JWT_SECRET,
    NODE_ENV: process.env.NODE_ENV,

    public: {
      SMTP_Host: process.env.SMTP_HOST,
      SMTP_Port: process.env.SMTP_PORT,
      SMTP_User: process.env.SMTP_USER,
      DATABASE_URL: process.env.DATABASE_URL,
      PUBLIC_BASE_URL: process.env.PUBLIC_BASE_URL,
      JWT_SECRET: process.env.JWT_SECRET,
      NODE_ENV: process.env.NODE_ENV,
      version
    }
  },
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('🔥 UNHANDLED REJECTION:', reason);
});
process.on('uncaughtException', err => {
  console.error('💥 UNCAUGHT EXCEPTION:', err);
});