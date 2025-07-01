export default defineNuxtPlugin((nuxtApp) => {
  const host = nuxtApp.ssrContext?.event?.req?.headers?.host || ''

  let theme = ''
  if (host.startsWith('criomega.')) {
    theme = 'criomega'
  } else if (host.startsWith('clivet.')) {
    theme = 'clivet'
  }

  // Questo state sarà disponibile anche in `app.vue`
  useState('tenantTheme', () => theme)
})
