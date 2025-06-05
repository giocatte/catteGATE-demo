<template>
    <div class="relative contenitore_main">
        <NuxtLink to="/login" class="backLink">
            <Icon name="ion:arrow-back" />
            Torna alla login
        </NuxtLink>
        <div class="flex flex-row items-center justify-evenly lg:justify-between">
            <h1 class="text-2xl text-green-600 font-bold text-center">Recupero password</h1>
        </div>
        <div v-if="!token">
            <form @submit.prevent="requestReset"
                class="max-w-3xl flex flex-col lg:grid xl:grid-cols-3 lg:items-end gap-3">
                <UFormField description="Inserisci l'email associata al tuo utente:" required class="col-span-2">
                    <UInput v-model="email" placeholder="Email" class="w-full" required />
                </UFormField>
                <UButton type="submit" label="Richiedi recupero" color="success" variant="subtle" size="xl"
                    class="max-w-fit flex justify-center" trailing-icon="ion:refresh-circle-sharp" />
            </form>
            <p v-if="message" class="font-semibold text-2xl">{{ message }}</p>
        </div>

        <div v-else-if="!tokenValid">
            <p style="color: red">{{ error }}</p>
        </div>

        <div v-else>
            <form @submit.prevent="resetPassword"
                class="max-w-3xl flex flex-col lg:grid xl:grid-cols-3 lg:items-end gap-3">
                <UFormField label="Nuova password" required class="col-span-2">
                    <UInput required v-model="password" placeholder="Nuova password" size="lg"
                        :type="showPassword ? 'text' : 'password'" class="w-full" :ui="{ trailing: 'pe-1' }">
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showPassword" aria-controls="password"
                                @click="showPassword = !showPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UFormField label="Conferma password" required class="col-span-2">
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
                <UButton :disabled="isSubmitting" type="submit" label="Salva" color="success" variant="subtle" size="xl"
                    class="max-w-40 flex justify-center" trailing-icon="lucide:circle-check" />
            </form>
            <p v-if="error" class="text-error font-semibold text-2xl">{{ error }}</p>
            <p v-if="success" class="text-success font-semibold text-2xl">
                Password aggiornata con successo! Verrai reindirizzato al login...
            </p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const toast = useToast()
const token = route.query.token
const user = useUserStore()

const email = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const message = ref('')

const tokenValid = ref(true)

onMounted(async () => {
    if (token) {
        try {
            await $fetch('/api/remotegate/password/reset', { method: 'GET', params: { token } })
        } catch (e: any) {
            tokenValid.value = false
            error.value = e?.data?.statusMessage || 'Token non valido'
        }
    }
})


const requestReset = async () => {
    try {
        const res = await $fetch('/api/remotegate/password/reset-request', {
            method: 'POST',
            body: { email: email.value }
        })
        if (res.success) {
            toast.add({
                title: 'Invio Email',
                description: `Link per il recupero password inviato a: ${email.value}`,
                color: 'success',
                icon: 'lucide:circle-check'
            })
        }
    } catch (err: any) {
        toast.add({
            title: 'Invio Email',
            description: `Errore durante l'invio mail a ${email.value};\nErrore: ${err.statusCode === 400 ? 'Email non valida.' : (err?.data?.statusMessage || 'Errore sconosciuto.')}`,
            color: 'error',
            icon: 'ion:warning-outline'
        })
    }
}

const password = ref("");
const confirmPassword = ref("");
const error = ref("");
const success = ref(false);
const isSubmitting = ref(false);

const resetPassword = async () => {
    error.value = "";

    if (!token) {
        error.value = "Token mancante.";
        return;
    }

    if (!password.value || !confirmPassword.value) {
        error.value = "Inserisci la nuova password e la conferma.";
        return;
    }

    if (password.value !== confirmPassword.value) {
        error.value = "Le password non coincidono.";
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

        success.value = true;
        setTimeout(() => {
            user.clearUser()
        }, 3000);
    } catch (e: any) {
        error.value = e?.data?.statusMessage || "Errore durante il recupero.";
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