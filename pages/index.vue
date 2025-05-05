<template>
    <div class="contenitore_main" id="contenitore">
        <div class="grid grid-cols-2 gap-8 justify-center mt-20 text-center">
            <NuxtLink to="/impianti">
                <img src="/images/area_impianti.png" alt="Impianti" class="mx-auto mb-2" />
                <button class="button">Impianti</button>
            </NuxtLink>
            <NuxtLink to="/utenti" v-if="user.categoria !== 'Utente'">
                <img src="/images/area_utenti.png" alt="Utenti" class="mx-auto mb-2" />
                <button class="button">Utenti</button>
            </NuxtLink>
        </div>
        <div class="flex justify-center p-10 gap-5">
            <button class="button" @click="logOut()">LogOut</button>
            <button class="button" @click="navigateTo('/passwordReset')">Reset PWD</button>
        </div>
    </div>
</template>

<script setup>
definePageMeta({
    middleware: 'auth',
    layout: 'default'
})

import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'

const user = useUserStore()
user.loadFromStorage()
const router = useRouter()

function logOut() {
    user.clearUser()
    router.push('/login')
}
</script>

<style scoped></style>