import { getCookie, setCookie } from 'h3'

export default defineNuxtRouteMiddleware(async (to) => {
  const publicPages = ['/login', '/passwordReset']
  if (publicPages.includes(to.path)) return

  const user = useUserStore()
  const superadminOnlyPages = ['/impianti/nuovo', '/utenti', '/mobilerouter/']

  // 🌐 SERVER SIDE
  if (import.meta.server) {
    const event = useRequestEvent()
    if (!event) return

    const token = getCookie(event, 'user')
    const config = useRuntimeConfig()
    const { verifyUser } = await import('@/server/utils/jwt')

    const decoded = token ? verifyUser(token, config.JWT_SECRET) : null

    if (decoded?.username) {
      user.$patch({
        username: decoded.username,
        email: decoded.email,
        categoria: decoded.categoria,
      })
      event.context.auth = decoded

      // 🔒 BLOCCO PAGINE RISERVATE AI SUPERAMMINISTRATORI
      if (superadminOnlyPages.some(p => to.path.startsWith(p)) && decoded.categoria !== 'SuperAmministratore') {
        setCookie(event, 'redirect-from', to.fullPath, { path: '/', maxAge: 5 }) // cookie temporaneo
        return navigateTo('/impianti')
      }
    } else {
      return navigateTo('/login')
    }
  }

  // 🌐 CLIENT SIDE
  if (import.meta.client) {
    if (!user.isAuthenticated) {
      try {
        const me = await $fetch('/api/me')
        if (me?.username) {
          user.$patch({
            username: me.username,
            email: me.email,
            categoria: me.categoria,
          })

          // 🔒 BLOCCO PAGINE RISERVATE AI SUPERAMMINISTRATORI
          if (superadminOnlyPages.some(p => to.path.startsWith(p)) && me.categoria !== 'SuperAmministratore') {
            return navigateTo('/impianti')
          }
        } else {
          return navigateTo('/login')
        }
      } catch {
        return navigateTo('/login')
      }
    } else {
      const me = await $fetch('/api/me')
      if (!me?.username) {
        user.clearUser()
        return navigateTo('/login')
      }
      // 🔒 Se già loggato e client-side, controlla il ruolo direttamente da Pinia
      if (superadminOnlyPages.some(p => to.path.startsWith(p)) && user.categoria !== 'SuperAmministratore') {
        return navigateTo('/impianti')
      }
    }
  }

  if (import.meta.client && user.isAuthenticated) {
    const me = await $fetch('/api/me')
    if (!me?.username) {
      user.clearUser()
      return navigateTo('/login')
    }
  }
})
