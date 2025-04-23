export const useUserStore = defineStore("user", {
  state: () => ({
    username: null as string | null,
    categoria: null as string | null,
  }),
  getters: {
    isLoggedIn: (state) => !!state.username,
  },
  actions: {
    loadFromStorage() {
      if (import.meta.client) {
        this.username = localStorage.getItem("username");
        this.categoria = localStorage.getItem("categoria");
      }
    },
    login({ username, categoria }: { username: string; categoria: string }) {
      this.username = username;
      this.categoria = categoria;
      if (import.meta.client) {
        localStorage.setItem("username", username);
        localStorage.setItem("categoria", categoria);
      }
    },
    logout() {
      this.username = null;
      this.categoria = null;
      if (import.meta.client) {
        localStorage.removeItem("username");
        localStorage.removeItem("categoria");
      }
    },
  },
});
