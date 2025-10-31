<template>
    <div v-if="tokenVerified" class="relative contenitore_main">
        <NuxtLink to="/login" class="backLink">
            <Icon name="ion:arrow-back" />
            Torna alla pagina di Login
        </NuxtLink>
        <div class="flex flex-row items-center justify-between">
            <h1 class="title">Recupero password</h1>
        </div>

        <div v-if="!token || !tokenValid">
            <form @submit.prevent="requestReset" class="xl:max-w-3xl mx-auto flex flex-col gap-5">
                <UFormField label="Inserisci l'email associata al tuo utente" required class="col-span-2">
                    <UInput type="email" v-model="email" placeholder="Email" class="w-full" required />
                </UFormField>
                <UButton type="submit" label="Richiedi recupero" size="xl"
                    class="btn max-w-fit self-center flex justify-center" icon="ion:refresh-circle-outline" />
            </form>
        </div>

        <!-- <div v-else-if="!tokenValid">
            <p style="color: red">Token non valido, effettuare una nuova richiesta.</p>
        </div> -->

        <div v-else-if="token && tokenValid">
            <form @submit.prevent="resetPassword" class="w-full flex flex-col lg:grid lg:grid-cols-2 gap-y-5 gap-x-3">
                <UFormField label="Nuova password" required>
                    <UInput required v-model="password" placeholder="Nuova password" size="lg"
                        :type="showPassword ? 'text' : 'password'" class="w-full"
                        :ui="{ trailing: 'pe-1', base: 'no-edge-eye' }">
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showPassword" aria-controls="password"
                                @click="showPassword = !showPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UFormField label="Conferma password" required>
                    <UInput required v-model="confirmPassword" placeholder="Conferma password" size="lg"
                        :type="showConfirmPassword ? 'text' : 'password'" class="w-full" :ui="{ trailing: 'pe-1' }">
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showConfirmPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showConfirmPassword" aria-controls="confirmPassword"
                                @click="showConfirmPassword = !showConfirmPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <div class="col-span-2 flex justify-center">
                    <UButton :disabled="isSubmitting" type="submit" label="Salva" size="xl" class="btn px-12"
                        icon="lucide:circle-check" />
                </div>
            </form>
            <!-- <p v-if="error" class="text-error font-semibold text-2xl">{{ error }}</p>
            <p v-if="success" class="text-success font-semibold text-2xl py-5">
                Password aggiornata con successo! Verrai reindirizzato al login...
            </p> -->
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
const { setToast } = useGlobalToast()

const route = useRoute()
const toast = useToast()
const token = route.query.token
const user = useUserStore()

const email = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const tokenValid = ref(false)
const tokenVerified = ref(false)

onMounted(async () => {
    if (token) {
        try {
            await $fetch('/api/remotegate/password/reset', { method: 'GET', params: { token } })
            tokenValid.value = true
        } catch (e: any) {
            await navigateTo('/passwordReset')
            setToast('error', 'Token non valido', 'Il token non è corretto o è scaduto, effettuare una nuova richiesta')
        }
    }
    tokenVerified.value = true
})


const requestReset = async () => {
    try {
        const res = await $fetch('/api/remotegate/password/reset-request', {
            method: 'POST',
            body: { email: email.value }
        })
        if (res.success) {
            setToast('success', 'Invio Email', `Link per il recupero password inviato a: ${email.value}`)
        }
    } catch (err: any) {
        setToast('error', 'Invio Email', `Errore durante l'invio mail a ${email.value};\nErrore: ${err.statusCode === 400 ? 'Email non valida.' : (err?.data?.statusMessage || 'Errore sconosciuto.')}`)
    }
}

const password = ref("");
const confirmPassword = ref("");
const error = ref("");
const isSubmitting = ref(false);

const resetPassword = async () => {
    error.value = "";

    if (!token) error.value = "Token mancante.";
    if (!password.value || !confirmPassword.value) error.value = "Inserisci la nuova password e la conferma.";
    if (password.value !== confirmPassword.value) error.value = "Le password non coincidono.";

    if (error.value.length) {
        setToast('error', 'Errore', error.value)
        return;
    }

    isSubmitting.value = true;

    try {
        const res = await $fetch("/api/remotegate/password/reset", {
            method: "POST",
            body: {
                token: token,
                password: password.value,
            },
        });

        setToast('success', 'Successo', 'Password aggiornata con successo! Verrai reindirizzato al login...')
        setTimeout(() => {
            user.clearUser()
            navigateTo('/login')
        }, 3000);
    } catch (e: any) {
        error.value = e?.data?.statusMessage || "Errore durante il recupero.";
        setToast('error', 'Errore', error.value)
    } finally {
        isSubmitting.value = false;
    }
}
</script>
<style>
:root {
    white-space: pre-line;
}
</style>