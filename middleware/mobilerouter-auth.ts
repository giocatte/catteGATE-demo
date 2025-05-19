// middleware/mobilerouter-auth.ts
export default defineNuxtRouteMiddleware(() => {
  const user = useMobilerouterUserStore()

  // Solo client-side: carica da localStorage
  if (import.meta.client) {
    user.loadFromStorage()

    if (!user.isAuthenticated) {
      console.log("Utente non autenticato (client), reindirizzo a /mobilerouter/login")
      return navigateTo("/mobilerouter/login")
    }
  }

  // Solo server-side: imposta il contesto (se utile per logging o altro)
  if (import.meta.server) {
    const event = useRequestEvent()
    if (event) {
      event.context.auth = {
        username: user.username,
        categoria: user.categoria,
      }
    }

    if (!user.username) {
      // Lato server evita redirect diretto, Nuxt lo ignora comunque
      console.warn("Utente non autenticato (server), potrebbe essere reindirizzato")
    }
  }
})
