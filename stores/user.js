// stores/user.js
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', {
    state: () => ({
        username: null,
        categoria: null,
    }),
    getters: {
        isLoggedIn: (state) => !!state.username,
    },
    actions: {
        login({ username, categoria }) {
            this.username = username
            this.categoria = categoria
            localStorage.setItem('username', username)
            localStorage.setItem('categoria', categoria)
        },
        logout() {
            this.username = null
            this.categoria = null
            localStorage.removeItem('username')
            localStorage.removeItem('categoria')
        },
        loadFromStorage() {
            this.username = localStorage.getItem('username')
            this.categoria = localStorage.getItem('categoria')
        },
    },
})
