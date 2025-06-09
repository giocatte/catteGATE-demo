import { defineStore } from "pinia";

export const useUserStore = defineStore("user", {
  state: () => ({
    username: "" as string,
    categoria: "" as string,
    token: "" as string, // se in futuro vorrai gestire sessione più sicura
  }),

  actions: {
    setUser(username: string, categoria: string) {
      this.username = username;
      this.categoria = categoria;
      this.saveToStorage();
    },


    clearUser() {
      this.username = "";
      this.categoria = "";
      this.token = "";
      if (typeof window !== "undefined") {
        localStorage.removeItem("user");
        document.cookie = "user=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;";
        useRouter().push('/login')
      }
    },

    saveToStorage() {
      if (typeof window !== "undefined") {
        const expiresInSec = 60 * 60; // 1 ora
        const expiresAt = Date.now() + expiresInSec * 1000;

        const cookieValue = encodeURIComponent(JSON.stringify({
          username: this.username,
          categoria: this.categoria,
        }));
        const expires = new Date(expiresAt).toUTCString();

        document.cookie = `user=${cookieValue}; path=/; expires=${expires}; SameSite=Lax;${location.protocol === 'https:' ? ' Secure;' : ''}`;
      }
    },

    loadFromStorage() {
      if (typeof window !== "undefined") {
        const cookie = document.cookie
          .split("; ")
          .find(row => row.startsWith("user="));

        if (cookie) {
          try {
            const parsed = JSON.parse(decodeURIComponent(cookie.split("=")[1]));
            this.username = parsed.username || "";
            this.categoria = parsed.categoria || "";
            return;
          } catch (e) {
            console.warn("Cookie malformato", e);
          }
        }

        // Nessun fallback su localStorage
      }
    }
  },

  getters: {
    isAuthenticated: (state) => !!state.username,
    isAdmin: (state) =>
      state.categoria === "Amministratore" ||
      state.categoria === "SuperAmministratore",
    isSuperAdmin: (state) => state.categoria === "SuperAmministratore",
    isUtente: (state) => state.categoria === "Utente"
  },
});
