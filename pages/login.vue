<template>
  <div id="contenitore" v-if="loaded && tenant"
    class="w-full h-[calc(100vh-2.5rem)] flex flex-col justify-between items-center">
    <NuxtImg v-if="bgImage.length" :src="bgImage"
      class="-z-10 size-full absolute top-0 left-0 object-center object-cover" draggable="false" />
    <div class="w-full flex flex-col items-center gap-y-5">
      <h1 class="mt-8 text-xl xl:text-2xl text-white">I tuoi impianti remoti, <b>sempre con te</b></h1>
      <NuxtImg class="max-w-xs md:w-1/2 md:max-w-lg min-h-52 select-none object-center object-contain" :src="loginImg"
        alt="Logo Remotegate Login" draggable="false" format="webp" />

      <form @submit.prevent="login" class="flex flex-col items-center justify-center gap-y-4 min-w-64">
        <UInput v-model="email" placeholder="Email" size="lg" required class="w-full" type="text" autofocus
          autocomplete="email"
          :ui="{ trailing: 'relative end-auto', base: 'h-full px-2 py-1', root: 'rounded-lg h-10' }">
        </UInput>
        <UInput v-model="password" placeholder="Password" size="lg" required :type="showPassword ? 'text' : 'password'"
          class="w-full" autocomplete="current-password" :ui="{ trailing: 'pe-1', base: 'no-edge-eye' }">
          <template #trailing>
            <UButton color="neutral" variant="link" size="sm" :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :aria-label="showPassword ? 'Hide password' : 'Show password'" :aria-pressed="showPassword"
              aria-controls="password" @click="showPassword = !showPassword" />
          </template>
        </UInput>

        <UButton label="LOGIN" type="submit" icon="lucide:log-in" size="xl" class="btnLogin" />
      </form>

      <!-- <div id="tentativiEsauriti" v-if="tentativiEsauriti && tempoRimanente && tempoRimanente !== '00:00'"
        class="mt-32">
        <p class="text-lg font-semibold bg-red-500 p-3.5 border-2 border-error rounded-md text-white text-center">
          Superato il numero di tentativi di login.<br />Riprova tra <b>{{ tempoRimanente }}</b> oppure
          <NuxtLink to="/passwordReset">clicca qui</NuxtLink>.
        </p>
      </div> -->
    </div>
    <UButton label="Recupera password" to="/passwordReset" icon="lucide:key-round"
      class="text-white font-semibold bg-transparent border border-white shadow-2xl hover:shadow-xs hover:bg-background-btn-hover hover:text-btn-hover mb-10" />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const { tenant } = useTenant()

const toast = useToast()
const toastShown = ref(false)

const email = ref('')
const password = ref('')
const tentativiEsauriti = ref(false)
const router = useRouter()
const user = useUserStore()
const showPassword = ref(false)

const maxTentativi = 3
const minutiBlocco = 1
const tempoRimanente = ref('')
let countdownInterval = null
const loaded = ref(false)
const loginImg = computed(() => getLoginImg_Tenant())

onMounted(() => {
  loaded.value = true
  if (user.isAuthenticated) {
    router.push('/impianti')
    return
  }

  if (countdownInterval) clearInterval(countdownInterval)

  const tentativi = Number(localStorage.getItem('tentativiLogin')) || 0
  const bloccoFino = localStorage.getItem('loginBlockUntil')

  if (tentativi >= maxTentativi && bloccoFino) {
    const now = new Date()
    const unlockTime = new Date(bloccoFino)

    if (now < unlockTime) {
      tentativiEsauriti.value = true
      aggiornaCountdown()
      countdownInterval = setInterval(aggiornaCountdown, 1000)
    } else {
      localStorage.setItem('tentativiLogin', '0')
      localStorage.removeItem('loginBlockUntil')
      tentativiEsauriti.value = false
      tempoRimanente.value = ''
    }
  }
})

async function login() {
  if (tentativiEsauriti.value) return

  const result = await $fetch('/api/auth/login', {
    method: 'POST',
    body: { email: email.value, password: password.value }
  })

  if (result?.success) {
    localStorage.setItem('tentativiLogin', '0')
    localStorage.removeItem('loginBlockUntil')
    // console.log("LOGIN result:", result)
    user.setUser(result.username, result.email, result.categoria)
    await navigateTo('/impianti')
  } else {
    let tentativi = Number(localStorage.getItem('tentativiLogin')) || 0
    tentativi++
    localStorage.setItem('tentativiLogin', tentativi)

    if (tentativi >= maxTentativi && !result.tentativiSuperati) {
      // Blocca login per minutiBlocco
      const blockUntil = new Date(Date.now() + minutiBlocco * 60 * 1000) // ora + minutiBlocco
      localStorage.setItem('loginBlockUntil', blockUntil.toISOString())
      tentativiEsauriti.value = true

      showBlockToast(minutiBlocco)

      // ✅ Inizia subito il countdown
      aggiornaCountdown()
      countdownInterval = setInterval(aggiornaCountdown, 1000)
    }
    else {
      toast.add({
        title: result.message,
        color: 'error',
        icon: 'ion:warning-outline'
      })
    }
  }
}

function aggiornaCountdown() {
  const bloccoFino = localStorage.getItem('loginBlockUntil')
  if (!bloccoFino) return

  const now = new Date()
  const unlockTime = new Date(bloccoFino)
  const diffMs = unlockTime - now

  if (diffMs <= 0) {
    clearInterval(countdownInterval)
    tentativiEsauriti.value = false
    localStorage.setItem('tentativiLogin', '0')
    localStorage.removeItem('loginBlockUntil')
    tempoRimanente.value = ''
    toast.remove('BlockLoginToast')
    toastShown.value = false
    return
  }

  const minuti = Math.floor(diffMs / 60000)
  const secondi = Math.floor((diffMs % 60000) / 1000)
  tempoRimanente.value = `${minuti.toString().padStart(2, '0')}:${secondi.toString().padStart(2, '0')}`

  // 🔍 Cerca il toast con id "BlockLoginToast"
  const existingToast = toast.toasts.value.find(t => t.id === 'BlockLoginToast')

  if (existingToast) {
    // ✅ Aggiorna la descrizione se il toast esiste già
    toast.update('BlockLoginToast', {
      description: `Riprova tra ${secondi} secondi.`
    })
  } else if (!toastShown.value) {
    // ✅ Se non esiste (es. dopo un refresh), crealo da zero
    showBlockToast(minuti)
  }
}


function showBlockToast(minutiBlocco = 0) {
  toast.add({
    id: 'BlockLoginToast',
    title: 'Troppi tentativi di login errati.',
    description: `Riprova tra ${minutiBlocco * 60} secondi.`, //\nO clicca qui per resettare la password.
    duration: minutiBlocco * 60 * 1000, // millisecondi
    close: false,                        // nasconde la X / bottone di chiusura (documentato). :contentReference[oaicite:4]{index=4}
    color: 'error',
    icon: 'ion:warning-outline',
    orientation: 'vertical',
    progress: false,                      // mostra la barra di progresso (opzionale)
    // idealmente: disabilitiamo swipe/drag/pause per sicurezza (vedi nota sotto)
    swipe: false,
    draggable: false,
    pauseOnHover: false,
    pauseOnFocusLoss: false,
    closeOnEscape: false,
    // click sull'intero toast: unica azione consentita -> naviga a /passwordReset
    // onClick: () => router.push('/passwordReset'),
    ui: { title: 'text-lg font-bold', description: 'text-default' },
    actions: [{
      icon: 'i-lucide-refresh-cw',
      label: 'Reset password',
      color: 'neutral',
      variant: 'outline',
      onClick: () => router.push('/passwordReset')
    }]
  })
  toastShown.value = true
}

const getLoginImg_Tenant = () => {
  // console.log("getLoginImg_Tenant", tenant.value)
  switch (tenant.value) {
    case 'criomega':
      return '/images/logo_criomega_login.png'
    case 'ferrari':
      return '/images/logo_ferrari_login.png'
    case 'mdservice':
      return '/images/logo_mdservice_login.png'
    default:
      return '/images/logo_remotegate_login.png'
  }
}

const bgImage = computed(() => getBackgroundImg_Tenant())
const getBackgroundImg_Tenant = () => {
    // console.log("getBackgroundImg_Tenant:", tenant.value)
    switch (tenant.value) {
        case 'criomega':
            return '/images/criomega_bg.jpg'
        case 'ferrari':
            return '/images/ferrari_bg.jpg'
        case 'mdservice':
            return '/images/mdservice_bg.jpg'
        default:
            return ''
    }
}

</script>