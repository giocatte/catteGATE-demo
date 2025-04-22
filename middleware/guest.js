// middleware/guest.js
export default defineNuxtRouteMiddleware((to, from) => {
    const user = useUserStore()
    if (user.isLoggedIn) {
      return navigateTo('/')
    }
  })
  