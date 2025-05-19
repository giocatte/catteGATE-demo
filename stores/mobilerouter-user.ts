// stores/mobilerouter-user.ts
import { defineStore } from "pinia"

export const useMobilerouterUserStore = defineStore("mobilerouter-user", {
  state: () => ({
    username: "" as string,
    categoria: "" as string,
    token: "" as string,
  }),

  actions: {
    setUser(username: string, categoria: string) {
      this.username = username
      this.categoria = categoria
      this.saveToStorage()
    },

    clearUser() {
      this.username = ""
      this.categoria = ""
      this.token = ""
      if (typeof window !== "undefined") {
        localStorage.removeItem("mobilerouter-user")
      }
    },

    saveToStorage() {
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "mobilerouter-user",
          JSON.stringify({
            username: this.username,
            categoria: this.categoria,
            token: this.token,
          })
        )
      }
    },

    loadFromStorage() {
      if (typeof window !== "undefined") {
        const data = localStorage.getItem("mobilerouter-user")
        if (data) {
          const obj = JSON.parse(data)
          this.username = obj.username || ""
          this.categoria = obj.categoria || ""
          this.token = obj.token || ""
        }
      }
    },
  },

  getters: {
    isAuthenticated: (state) => !!state.username,
    isAdmin: (state) =>
      state.categoria === "Amministratore" || state.categoria === "SuperAmministratore",
    isSuperAdmin: (state) => state.categoria === "SuperAmministratore",
    isUtente: (state) => state.categoria === "Utente",
  },
})
