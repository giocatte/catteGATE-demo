<template>
  <div id="contenuto">
    <div id="menu">
      <a href="https://www.criotherm.com"><img width="60" src="/images/czlogo.png" /></a>
      <span class="menu-right">
        scopri<br />
        <a href="https://www.criotherm.com/remotegate/">remoteGATE</a>
      </span>
    </div>

    <div id="contenitore" class="flex flex-col items-center justify-center gap-y-5">
      <h1>I tuoi impianti remoti, <b>sempre con te</b></h1>
      <img class="size-48" src="/images/logo.png" />

      <form @submit.prevent="login" class="flex flex-col items-center justify-center gap-y-4">
        <input v-model="username" type="text" placeholder="username" />
        <input v-model="password" type="password" placeholder="password" />
        <button class="button w-[80%]">LOGIN</button>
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
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const username = ref('')
const password = ref('')
const error = ref('')
const tentativiEsauriti = ref(false)
const router = useRouter()
const user = useUserStore()

const maxTentativi = 3

onMounted(() => {
  user.loadFromStorage()

  if (user.isAuthenticated) {
    router.push('/')
  }

  const tentativi = Number(localStorage.getItem('tentativiLogin')) || 0
  tentativiEsauriti.value = tentativi >= maxTentativi
})

async function login() {
  if (tentativiEsauriti.value) return

  const result = await $fetch('/api/auth/login', {
    method: 'POST',
    body: { username: username.value, password: password.value }
  })

  if (result?.success) {
    localStorage.setItem('tentativiLogin', '0')
    user.setUser(result.username, result.categoria);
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
</style>