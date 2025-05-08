/** @type {import('tailwindcss').Config} */
import { preset } from '@nuxt/ui'
export default {
  presets: [preset],
  content: [
    "./components/**/*.{vue,js,ts}",
    "./layouts/**/*.{vue,js,ts}",
    "./pages/**/*.{vue,js,ts}",
    "./app.vue",
    "./plugins/**/*.{js,ts}",
    "./nuxt.config.ts"
  ],
  theme: {
    extend: {}
  },
  plugins: []
}
