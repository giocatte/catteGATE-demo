<template>
    <div class="container">
        <h1>Reset Password</h1>

        <div v-if="!token">
            <form @submit.prevent="requestReset">
                <label>Email</label>
                <input v-model="email" type="email" required />
                <button type="submit">Richiedi reset</button>
            </form>
            <p v-if="message">{{ message }}</p>
        </div>

        <div v-else>
            <form @submit.prevent="resetPassword">
                <div>
                    <label>Nuova Password</label>
                    <input v-model="password" type="password" required />
                </div>
                <div>
                    <label>Conferma Password</label>
                    <input v-model="confirmPassword" type="password" required />
                </div>
                <button type="submit" :disabled="isSubmitting">Salva</button>
            </form>

            <p v-if="error" style="color: red">{{ error }}</p>
            <p v-if="success" style="color: green">Password aggiornata con successo! Verrai reindirizzato al login...
            </p>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ref } from 'vue'

const route = useRoute()
const router = useRouter()
const token = route.query.token
console.log('Token:', token)

const email = ref('')
const message = ref('')

const requestReset = async () => {
    try {
        const res = await $fetch('/api/password/reset-request', {
            method: 'POST',
            body: { email: email.value }
        })
        if (res.success) {
            message.value = 'Se l\'email è corretta riceverai un link per il reset.'
        }
    } catch (err) {
        message.value = 'Errore durante la richiesta.'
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
        const res = await $fetch("/api/password/reset", {
            method: "POST",
            body: {
                token: token,
                password: password.value,
            },
        });

        success.value = true;
        setTimeout(() => {
            router.push("/login");
        }, 3000);
    } catch (e: any) {
        error.value = e?.data?.statusMessage || "Errore durante il reset.";
    } finally {
        isSubmitting.value = false;
    }
}
</script>