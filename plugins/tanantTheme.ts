export default defineNuxtPlugin((nuxtApp) => {
    const tenant = nuxtApp.ssrContext?.event.context.tenantTheme || ''
    const state = useState('tenantTheme', () => tenant)
})
