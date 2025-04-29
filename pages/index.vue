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
        <div class="flex justify-center p-10">
            <button class="button" @click="logOut()">LogOut</button>
        </div>
    </div>
</template>

<script setup>
definePageMeta({
    middleware: 'auth'
})

import { useUserStore } from '@/stores/user'
import { useRouter } from 'vue-router'
import { onMounted } from 'vue'

const user = useUserStore()
const router = useRouter()

onMounted(() => {
    user.loadFromStorage()

    if (!user.isAuthenticated) {
        router.push('/login')
    }
})

function logOut() {
    user.clearUser()
    router.push('/login')
}
</script>

<style scoped></style>