import { getCookie } from 'h3'

export default defineNuxtRouteMiddleware(async (to) => {
  const publicPages = ['/login', '/passwordReset']
  if (publicPages.includes(to.path)) return

  const user = useUserStore()

  if (import.meta.server) {
    const event = useRequestEvent()
    if (!event) return

    const token = getCookie(event, 'user')
    const config = useRuntimeConfig()
    const { verifyUser } = await import('@/server/utils/jwt')

    const decoded = token ? verifyUser(token, config.JWT_SECRET) : null

    if (decoded?.username) {
      // Popola Pinia SSR
      user.$patch({
        username: decoded.username,
        email: decoded.email,
        categoria: decoded.categoria,
      })
      // Puoi salvare anche in event.context.auth se serve
      event.context.auth = decoded
    } else {
      // Token mancante o non valido, redirect
      return navigateTo('/login')
    }
  }

  if (import.meta.client) {
    // Se al primo caricamento Pinia è vuoto, chiama API /api/me
    if (!user.isAuthenticated) {
      try {
        const me = await $fetch('/api/me')
        if (me?.username) {
          user.$patch({
            username: me.username,
            email: me.email,
            categoria: me.categoria,
          })
        } else {
          return navigateTo('/login')
        }
      } catch {
        return navigateTo('/login')
      }
    }
  }
})
