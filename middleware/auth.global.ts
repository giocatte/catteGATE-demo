import { getUserFromPiniaSession } from '~/server/utils/auth'
export default defineNuxtRouteMiddleware(async (to) => {
  // Non applicare il middleware su /login o /passwordReset ecc.
  const publicPages = ["/login", "/passwordReset"];
  if (publicPages.includes(to.path)) return;

  const user = useUserStore();
  user.loadFromStorage();

  if (import.meta.client) {
    if (!user.isAuthenticated) {
      console.log("Utente non autenticato, reindirizzando a /login");
      return navigateTo("/login");
    }
  } else if (import.meta.server) {
    const event = useRequestEvent();
    if (event) {
      const cookieUser = await getUserFromPiniaSession(event);
      if (cookieUser && cookieUser.username) {
        event.context.auth = {
          username: cookieUser.username,
          categoria: cookieUser.categoria,
        };
      } else {
        user.clearUser()
        return navigateTo("/login");
      }
    }
  }
});
