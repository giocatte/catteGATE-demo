<template>
    <div id="container" class="p-8">
        <div class="flex flex-col lg:flex-row lg:justify-evenly gap-y-8 items-center text-center">
            <NuxtLink to="/impianti">
                <div class="flex flex-col flex-nowrap w-fit p-4 border-green-500 border-2 rounded-xl">
                    <!-- <p class="font-bold text-xl p-1">Impianti</p> -->
                    <img src="/images/area_impianti.png" alt="Impianti" class="h-40 w-auto mx-auto" />
                    <button class="button">Impianti</button>
                </div>
            </NuxtLink>

            <NuxtLink to="/utenti" v-if="user.categoria !== 'Utente'">
                <div class="flex flex-col flex-nowrap w-fit p-4 border-green-500 border-2 rounded-xl">
                    <img src="/images/area_utenti.png" alt="Utenti" class="h-40 mx-auto" />
                    <button class="button">Utenti</button>
                </div>
            </NuxtLink>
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

localStorage.setItem('pageTitle', 'Remotegate')
</script>

<style scoped></style>