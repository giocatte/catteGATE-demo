//stores/user.ts
import { defineStore } from "pinia";

export const useUserStore = defineStore("user", {
  state: () => ({
    username: "" as string,
    email: "" as string,
    categoria: "" as string,
    token: "" as string, // se in futuro vorrai gestire sessione più sicura
  }),

  actions: {
    setUser(username: string, email: string, categoria: string) {
      this.username = username
      this.email = email
      this.categoria = categoria
    },
    async clearUser() {
      await $fetch('/api/auth/logout', { method: 'POST', params: { username: this.username } })
      if (localStorage.getItem('userinfo')) localStorage.removeItem('userinfo')
      this.username = ''
      this.email = ''
      this.categoria = ''
      this.token = ''
      if (typeof window !== 'undefined') {
        // Non pulire cookie lato client, solo reindirizza
        useRouter().push('/login')
      }
    },
  },

  getters: {
    isAuthenticated: (state) => !!state.username && !!state.email,
    isAdmin: (state) =>
      state.categoria === "Amministratore" ||
      state.categoria === "SuperAmministratore",
    isSuperAdmin: (state) => state.categoria === "SuperAmministratore",
    isUtente: (state) => state.categoria === "Utente"
  },
});
