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
      }
    },

    saveToStorage() {
      if (typeof window !== "undefined") {
        // localStorage.setItem("user", JSON.stringify({ username: this.username, categoria: this.categoria, token: this.token, }));

        const expiresInSec = 60 * 60; // 60*60secondi = 1 ora; 15*60secondi = 15 minuti
        const expiresAt = Date.now() + expiresInSec * 1000;

        localStorage.setItem("user", JSON.stringify({
          username: this.username,
          categoria: this.categoria,
          token: this.token,
          expiresAt
        }));
      }
    },

    loadFromStorage() {
      if (typeof window !== "undefined") {
        const data = localStorage.getItem("user");
        if (data) {
          const obj = JSON.parse(data);
          console.log("obj", obj);
          const now = Date.now();
          if (obj.expiresAt && obj.expiresAt < now) {
            this.clearUser(); // Scaduto
            return;
          }
          this.username = obj.username || "";
          this.categoria = obj.categoria || "";
          this.token = obj.token || "";
        }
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
