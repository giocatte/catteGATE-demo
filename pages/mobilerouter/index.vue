<template>
    <div class="contenitore_main text-3xl flex flex-col">
        <ULink to="/mobilerouter/dispositivi">Visualizza tutti i Dispositivi</ULink>
        <ULink to="/mobilerouter/utenti">Visualizza tutti gli Utenti</ULink>
        <UButton label="Logout" @click="logOut()" class="max-w-40" />
        <p v-if="message.length > 0">{{ message }}</p>
    </div>
</template>

<script setup lang="ts">
definePageMeta({ middleware: 'mobilerouter-auth', layout: 'default' })
import { useMobilerouterUserStore } from '@/stores/mobilerouter-user'
const user = useMobilerouterUserStore()
user.loadFromStorage()

const message = ref('')

const logOut = async () => {
    user.clearUser()
    message.value = "Logout effettuato, reindirizzamento in corso..."
    setTimeout(async () => {
        await navigateTo('/mobilerouter/login')
    }, 1000)
}
</script>

<style scoped></style>