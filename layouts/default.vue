<template>
    <UContainer class="pb-4">
        <div id="Layout" class="sticky top-0 left-0 bg-background w-full py-1.5 z-20">
            <div v-if="user && user.username && user.username.length > 0" class="w-full grid grid-cols-3 items-center">
                <!-- <Icon name="ion:menu" size="28" /> -->
                <NuxtLink to="/">
                    <img src="/images/logo.png" alt="Logo Remotegate" class="size-11 justify-self-start">
                </NuxtLink>
                <p class="text-xl font-bold text-center justify-self-center">Remotegate</p>
                <UDropdownMenu size="lg" :items="userOptions"
                    :content="{ align: 'center', side: 'bottom', sideOffset: 1 }"
                    :ui="{ content: 'w-fit bg-background border-[1px] z-50', label: 'cursor-pointer' }">
                    <div
                        class="w-fit flex flex-col items-center justify-self-end border-2 border-gray-300 rounded-lg p-1 cursor-pointer">
                        <Icon name="ion:person-circle-outline" size="20" />
                        <p class="font-mono text-xs">{{ user.username }}</p>
                    </div>
                </UDropdownMenu>
            </div>
            <div v-else class="w-full flex justify-between items-center">
                <NuxtLink href="https://www.criotherm.com">
                    <img src="/images/czlogo.png" class="size-10" alt="Criotherm Logo" />
                </NuxtLink>
                <NuxtLink href="https://www.criotherm.com/remotegate/" target="_blank" class="text-green-800 hover:text-green-600 visited:text-purple-400">
                    <p class="justify-self-end underline">scopri remoteGATE </p>
                </NuxtLink>
            </div>
        </div>
        <USeparator class="bg-accented" size="md"/>
        <slot />
    </UContainer>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { useUserStore } from '@/stores/user'
import { USeparator } from '#components'
const user = useUserStore()
user.loadFromStorage()
const colorMode = useColorMode()

onMounted(() => {
    if (colorMode.value !== colorMode.preference) {
        colorMode.preference = colorMode.value
    }
})

const userOptions = computed<DropdownMenuItem[]>(() => [
    {
        label: colorMode.preference === 'dark' ? 'Modalità Dark' : 'Modalità Light',
        icon: colorMode.preference === 'dark' ? 'ion:moon' : 'ion:sunny',
        onSelect: () => {
            colorMode.preference = colorMode.preference === 'dark' ? 'light' : 'dark'
        },
        class: 'cursor-pointer'
    },
    {
        label: 'Account',
        icon: 'ion:person-outline',
        to: `/utenti/${user.username}`
    },
    {
        label: 'Reset Password',
        icon: 'ion:build-outline',
        to: '/passwordReset'
    },
    {
        label: 'Logout',
        icon: 'ion:log-out-outline',
        onSelect: () => {
            user.clearUser()
            navigateTo('/login')
        },
        class: 'cursor-pointer text-red-400'
    },
])
</script>

<style scoped></style>