// middleware/auth.ts
export default defineNuxtRouteMiddleware(() => {
  const user = useUserStore();
  user.loadFromStorage();

  // Carica solo se siamo nel client (evita il problema SSR)
  if (import.meta.client) {
    user.loadFromStorage();

    // Controlla l'autenticazione solo dopo aver caricato i dati
    if (!user.isAuthenticated) {
      return navigateTo('/login');
    }
  }

  if (import.meta.server) {
    const event = useRequestEvent();
    console.log("Auth middleware - set event.context.auth:", user.username);
    // Setta l'utente nella sessione lato server
    if (event) {
      event.context.auth = {
        username: user.username,
        categoria: user.categoria,
      };
    }
  }

  if (!user.username) {
    console.log("Auth middleware - redirect to login");
    return navigateTo("/login");
  }
});
