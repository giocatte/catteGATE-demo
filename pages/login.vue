<template>
  <div id="contenuto">
    <div id="menu">
      <a href="https://www.criotherm.com"><img width="60" src="/images/czlogo.png" /></a>
      <span class="menu-right">
        scopri<br />
        <a href="https://www.criotherm.com/remotegate/">remoteGATE</a>
      </span>
    </div>

    <div id="contenitore" class="contenitore_main">
      <h1>I tuoi impianti remoti, <b>sempre con te</b></h1>
      <img class="logo_login_remotegate" src="/images/logo.png" />

      <form @submit.prevent="login" class="formstyle">
        <input v-model="username" type="text" placeholder="username" />
        <input v-model="password" type="password" placeholder="password" />
        <button class="round-button">LOGIN</button>
        <br />
        <NuxtLink to="/passwordReset">Recupero password</NuxtLink>
      </form>

      <div v-if="error" class="error">{{ error }}</div>
      <div id="tentativiEsauriti" v-if="tentativiEsauriti">
        Superato il numero di tentativi di login. Aggiorna la pagina o
        <NuxtLink to="/passwordReset">clicca qui</NuxtLink>.
      </div>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: 'guest'
})

import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const username = ref('')
const password = ref('')
const error = ref('')
const tentativiEsauriti = ref(false)
const router = useRouter()
const user = useUserStore()
const isAdmin = computed(() => user.categoria && user.categoria !== 'Utente')

const maxTentativi = 3

onMounted(() => {
  user.loadFromStorage()

  if (user.isLoggedIn) {
    router.push('/')
  }

  const tentativi = Number(localStorage.getItem('tentativiLogin')) || 0
  tentativiEsauriti.value = tentativi >= maxTentativi
})

const login = async () => {
  if (tentativiEsauriti.value) return

  const { data } = await useFetch('/api/auth/login', {
    method: 'POST',
    body: { username: username.value, password: password.value }
  })

  if (data.value?.success) {
    localStorage.setItem('tentativiLogin', '0')
    user.login({
      username: data.value.username,
      categoria: data.value.categoria
    })
    router.push('/')
  } else {
    let tentativi = Number(localStorage.getItem('tentativiLogin')) || 0
    tentativi++
    localStorage.setItem('tentativiLogin', tentativi)
    error.value = 'Credenziali non valide'

    if (tentativi >= maxTentativi) {
      tentativiEsauriti.value = true
    }
  }
}

</script>

<style scoped>
.menu-right {
  position: absolute;
  top: 10px;
  right: 25px;
  text-align: right;
}

.logo_login_remotegate {
  margin-top: 20px;
  width: 200px;
}
</style>