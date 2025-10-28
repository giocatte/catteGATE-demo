<template>
    <div class="relative contenitore_main">
        <div class="flex flex-row items-center justify-start">
            <h1 class="title">Cambio password</h1>
        </div>
        <UContainer>
            <!-- <div class="w-full min-h-20 my-5">
                <UAlert v-show="pwdError" title="Errore" icon="ion:warning-outline" variant="solid"
                    :description="pwdError" color="error" />
            </div> -->
            <form v-if="utente" @submit.prevent="cambioPassword"
                class="w-full flex flex-col xl:grid xl:grid-cols-3 gap-y-5 xl:gap-3">
                <UFormField label="Vecchia password" required class="row-start-1 col-start-1">
                    <UInput required v-model="form.vecchiaPassword" placeholder="Vecchia password" size="lg"
                        class="w-full" :ui="{ trailing: 'pe-1' }" :type="showOldPassword ? 'text' : 'password'">
                        <!-- @blur="comparePasswords"> -->
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showOldPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showOldPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showOldPassword" aria-controls="password"
                                @click="showOldPassword = !showOldPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UFormField label="Nuova password" required class="row-start-1 col-start-2">
                    <UInput required v-model="newPassword" placeholder="Nuova password" size="lg" class="w-full"
                        :ui="{ trailing: 'pe-1' }" :type="showNewPassword ? 'text' : 'password'">
                        <!-- @change="comparePasswords"> -->
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showNewPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showNewPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showNewPassword" aria-controls="confirmPassword"
                                @click="showNewPassword = !showNewPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UFormField label="Conferma Nuova password" required class="row-start-1 col-start-3">
                    <UInput required v-model="confirmPassword" placeholder="Conferma Nuova password" size="lg"
                        class="w-full" :ui="{ trailing: 'pe-1' }" :type="showConfirmPassword ? 'text' : 'password'">
                        <!-- @change="comparePasswords"> -->
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showConfirmPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showConfirmPassword" aria-controls="confirmPassword"
                                @click="showConfirmPassword = !showConfirmPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UButton type="submit" label="Salva" color="success" variant="solid" size="xl"
                    class="row-start-2 col-start-2 place-self-center btn w-44 mt-5 justify-center"
                    icon="ion:checkmark-circle-outline" />
            </form>
        </UContainer>
        <p v-if="error" class="text-error font-semibold text-2xl">{{ error }}</p>
        <p v-if="success" class="text-success font-semibold text-2xl py-5">Password aggiornata con successo! Verrai
            reindirizzato al
            login...
        </p>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'

const user = useUserStore()

const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)

const { data: utente, pending, error } = await useAsyncData(() =>
    $fetch<{
        username: string
        nome: string
        cognome: string
        email: string
        categoria: string
        societa: string
        valido: boolean
        usernameresponsabile: string
    }>(`/api/remotegate/utenti/${user.username}`)
)

const form = reactive({
    username: utente.value?.username,
    nome: utente.value?.nome,
    cognome: utente.value?.cognome,
    email: utente.value?.email,
    categoria: utente.value?.categoria,
    societa: utente.value?.societa,
    valido: true,
    usernameresponsabile: utente.value?.usernameresponsabile,
    vecchiaPassword: '',
    nuovaPassword: '',
})

const newPassword = ref("");
const confirmPassword = ref("");
const success = ref(false);
const toast = useToast()
const cambioPassword = async () => {
    if (newPassword.value === confirmPassword.value) {
        try {
            showOldPassword.value = false
            showNewPassword.value = false
            showConfirmPassword.value = false
            form.nuovaPassword = confirmPassword.value
            // form.vecchiaPassword = ''
            // newPassword.value = ''
            // confirmPassword.value = ''
            const { error } = await useFetch(`/api/remotegate/utenti/cambioPassword`, {
                method: 'PUT' as any,
                body: form
            })
            if (error.value) toast.add({
                title: 'Errore',
                description: `Cambio password fallito: ${error.value?.statusMessage}`,
                color: 'error',
                icon: 'ion:warning-outline'
            })
            else {
                toast.add({
                    title: 'Cambio password',
                    description: 'Password cambiata con successo! Verrai reindirizzato alla login a breve...',
                    color: 'success',
                    icon: 'ion:checkmark-circle-outline'
                })
                setTimeout(() => {
                    user.clearUser()
                    navigateTo('/login')
                }, 3500);
            }
        } catch (error) {
            toast.add({
                title: 'Errore',
                description: `Errore imprevisto: ${error}`,
                color: 'error',
                icon: 'ion:warning-outline'
            })
        }
    }
}
</script>