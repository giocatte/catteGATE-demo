import { getCookie } from 'h3'

export default defineNuxtRouteMiddleware(async (to) => {
  const publicPages = ['/login', '/passwordReset']
  if (publicPages.includes(to.path)) return

  const user = useUserStore()
  await nextTick()
  user.loadFromStorage()

  if (import.meta.client) {
    if (!user.isAuthenticated) {
      console.log('Utente non autenticato, reindirizzando a /login')
      return navigateTo('/login')
    }
  }

  if (import.meta.server) {
    const event = useRequestEvent()
    if (!event) return

    const token = getCookie(event, 'user')
    const config = useRuntimeConfig()
    const JWT_SECRET = config.JWT_SECRET || 'un-segreto-super-sicuro'

    // IMPORTA SOLO LATO SERVER
    const { verifyUser } = await import('~/server/utils/jwt')

    const decoded = token ? verifyUser(token, JWT_SECRET) : null

    if (decoded && decoded.username) {
      event.context.auth = {
        id: decoded.id,
        username: decoded.username,
        categoria: decoded.categoria,
      }
    } else {
      user.clearUser()
    }
  }
})
