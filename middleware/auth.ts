// middleware/auth.ts
export default defineNuxtRouteMiddleware(() => {
  const user = useUserStore();
  user.loadFromStorage();

  // Carica solo se siamo nel client (evita il problema SSR)
  if (import.meta.client) {
    user.loadFromStorage();
    // console.log("Middleware auth", user.username, user.isAuthenticated);

    // Controlla l'autenticazione solo dopo aver caricato i dati
    if (!user.isAuthenticated) {
      console.log("Utente non autenticato, reindirizzando a /login");
      return navigateTo("/login");
    }/* else {
      console.log("Utente autenticato, reindirizzando a /");
      return navigateTo("/");
    }*/
  } else if (import.meta.server) {
    const event = useRequestEvent();
    // Setta l'utente nella sessione lato server
    if (event) {
      event.context.auth = {
        username: user.username,
        categoria: user.categoria,
      };
    }
    if (!user.username) {
      return navigateTo("/login");
    }
  }
});
