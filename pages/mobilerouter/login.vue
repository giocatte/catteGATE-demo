<template>
    <div id="contenuto">
        <div id="contenitore" class="flex flex-col items-center justify-center gap-y-5">
            <h1>I tuoi Mobile Routers, <b>sempre con te</b></h1>
            <img class="size-48" src="/images/logo.png" />

            <form @submit.prevent="login" class="flex flex-col items-center justify-center gap-y-4 min-w-64">
                <UInput v-model="username" placeholder="Username" size="lg" required class="w-full" type="text"
                    :ui="{ trailing: 'relative end-auto', base: 'h-full px-2 py-1', root: 'rounded-lg h-10' }">
                </UInput>
                <UInput v-model="password" placeholder="Password" size="lg" required
                    :type="showPassword ? 'text' : 'password'" class="w-full" :ui="{ trailing: 'pe-1' }">
                    <template #trailing>
                        <UButton color="neutral" variant="link" size="sm"
                            :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                            :aria-label="showPassword ? 'Hide password' : 'Show password'" :aria-pressed="showPassword"
                            aria-controls="password" @click="showPassword = !showPassword" />
                    </template>
                </UInput>

                <button class="button w-40 rounded-lg">LOGIN</button>
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useMobilerouterUserStore } from '@/stores/mobilerouter-user'

const router = useRouter()
const toast = useToast()

const username = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)

const store = useMobilerouterUserStore()

const login = async () => {
  loading.value = true
  try {
    const res = await $fetch('/api/mobilerouter/auth/login', {
      method: 'POST',
      body: { username: username.value, password: password.value }
    })

    // imposta lo store
    store.setUser(username.value, res.ruolo)

    toast.add({ title: 'Login riuscito', color: 'success' })
    router.push('/mobilerouter/')
  } catch (err: any) {
    toast.add({ title: 'Errore', description: err?.data?.statusMessage || 'Errore durante il login', color: 'error' })
  } finally {
    loading.value = false
  }
}
</script>

