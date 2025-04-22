export default defineNuxtRouteMiddleware(() => {
    const user = useUserStore()
    user.loadFromStorage()
    if (!user.isLoggedIn) {
      return navigateTo('/login')
    }
  })
  