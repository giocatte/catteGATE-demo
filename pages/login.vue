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

      <form @submit.prevent="login" class="flex flex-col items-center justify-center gap-y-4 min-w-64">
        <!-- <UInput v-model="username" type="text" placeholder="username" /> -->
        <!-- <input v-model="password" type="password" placeholder="password" /> -->
        <UInput v-model="username" placeholder="username" variant="ghost" size="lg"
          class="flex justify-between items-center border border-gray-300 rounded-lg w-full text-base h-fit text-black"
          type="text" required
          :ui="{ trailing: 'relative end-auto', base: 'h-full px-2 py-1', root: 'bg-[#e8f0fe] rounded-lg h-10' }">
        </UInput>
        <UInput v-model="password" placeholder="Password" variant="ghost" size="lg" required
          class="flex justify-between items-center border border-gray-300 rounded-lg w-full text-base h-fit text-black"
          :type="showPassword ? 'text' : 'password'"
          :ui="{ trailing: 'relative end-auto text-black', base: 'h-full px-2 py-1', root: 'bg-[#e8f0fe] rounded-lg h-10' }">
          <template #trailing>
            <UButton color="neutral" :icon="showPassword ? 'ion:eye-disabled' : 'ion:eye'" class="p-1.5"
              :size="showPassword ? '2xl' : 'xl'" :aria-label="showPassword ? 'Hide password' : 'Show password'"
              :aria-pressed="showPassword" aria-controls="password" @click="showPassword = !showPassword">
            </UButton>
          </template>
        </UInput>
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
import { UInput } from '#components'

const username = ref('')
const password = ref('')
const error = ref('')
const tentativiEsauriti = ref(false)
const router = useRouter()
const user = useUserStore()
const showPassword = ref(false)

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