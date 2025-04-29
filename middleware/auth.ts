export default defineNuxtRouteMiddleware(() => {
  const user = useUserStore();

  // Carica solo se siamo nel client (evita il problema SSR)
  if (import.meta.client) {
    user.loadFromStorage();

    // Controlla l'autenticazione solo dopo aver caricato i dati
    if (!user.isAuthenticated) {
      return navigateTo('/login');
    }
  }
});
