<template>
    <div id="container" class="p-8">
        <!-- <div class="flex flex-col xl:flex-row xl:justify-evenly gap-y-8 items-center text-center">
            <NuxtLink to="/impianti">
                <div class="flex flex-col flex-nowrap w-fit p-4 border-green-500 border-2 rounded-xl">
                    <img src="/images/area_impianti.png" alt="Impianti" class="h-40 w-auto mx-auto" />
                    <button class="button">Impianti</button>
                </div>
            </NuxtLink>

            <NuxtLink to="/utenti" v-if="user.isAdmin">
                <div class="flex flex-col flex-nowrap w-fit p-4 border-green-500 border-2 rounded-xl">
                    <img src="/images/area_utenti.png" alt="Utenti" class="h-40 mx-auto" />
                    <button class="button">Utenti</button>
                </div>
            </NuxtLink>
        </div>
        <UButton label="test email" @click="testEmail" /> -->
    </div>
</template>

<script setup lang="ts">
await navigateTo('/impianti')
</script>

<style scoped></style>