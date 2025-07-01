export default defineNuxtPlugin((nuxtApp) => {
  const hostname = window.location.hostname
  const root = document.documentElement

  if (hostname.startsWith('criomega.') || hostname.startsWith('criomega_new.')) {
    root.setAttribute('data-theme', 'criomega')
  } else if (hostname.startsWith('clivet.')) {
    root.setAttribute('data-theme', 'clivet')
  } else {
    root.removeAttribute('data-theme')
  }
})
