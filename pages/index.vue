<template>
    <div class="contenitore_main" id="contenitore">
        <div class="grid grid-cols-2 gap-8 justify-center mt-20 text-center">
            <NuxtLink to="/impianti">
                <img src="/images/area_impianti.png" alt="Impianti" class="mx-auto mb-2" />
                <button class="bg-green-700 text-white py-2 px-4 rounded mt-2 inline-block">Impianti</button>
            </NuxtLink>

            <NuxtLink to="/utenti" v-if="user.categoria !== 'Utente'">
                <img src="/images/area_utenti.png" alt="Utenti" class="mx-auto mb-2" />
                <button class="bg-green-700 text-white py-2 px-4 rounded mt-2 inline-block">Utenti</button>
            </NuxtLink>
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

    if (!user.isLoggedIn) {
        router.push('/login')
    }
})
</script>

<style scoped></style>