import { getCookie } from 'h3'

export default defineNuxtRouteMiddleware(async (to) => {
  const publicPages = ['/login', '/passwordReset']
  if (publicPages.includes(to.path)) return

  const user = useUserStore()

  if (import.meta.client) {
    user.loadFromStorage()
    if (!user.isAuthenticated) {
      console.log('Utente non autenticato, redirect a /login')
      return navigateTo('/login')
    }
  }

  if (import.meta.server) {
    const event = useRequestEvent()
    if (!event) return

    const token = getCookie(event, 'user')
    const config = useRuntimeConfig()
    const { verifyUser } = await import('@/server/utils/jwt')

    const decoded = token ? verifyUser(token, config.JWT_SECRET) : null

    if (decoded?.username) {
      event.context.auth = {
        id: decoded.id,
        username: decoded.username,
        email: decoded.email,
        categoria: decoded.categoria,
      }
    } else {
      user.clearUser()
    }
  }
})
