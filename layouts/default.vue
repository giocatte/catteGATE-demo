<template>
    <UContainer>
        <div id="Layout" class="sticky top-0 left-0 bg-background w-full py-1.5 z-20">
            <div v-if="user?.username?.length > 0">
                <SideBar v-show="$device.isDesktop && dWidth >= 1200" :username="user.username"
                    class="fixed top-0 left-0 w-[15vw] h-lvh z-30" />
                <div class="w-full grid grid-cols-3 items-center">
                    <NuxtLink to="/">
                        <img src="/images/logo.png" alt="Logo Remotegate" class="size-11 justify-self-start">
                    </NuxtLink>
                    <p class="text-xl font-bold text-center justify-self-center">Remotegate</p>
                    <UDropdownMenu size="lg" :items="userOptions"
                        :content="{ align: 'center', side: 'bottom', sideOffset: 1 }"
                        :ui="{ content: 'w-fit bg-background border-[1px] z-50', label: 'cursor-pointer' }">
                        <UButton icon="lucide:user" variant="subtle" color="neutral" size="md"
                            class="justify-self-end cursor-pointer" :label="user.username" />
                    </UDropdownMenu>
                </div>
            </div>
            <div v-else class="w-full flex justify-between items-center">
                <NuxtLink href="https://www.criotherm.com" target="_blank">
                    <img src="/images/czlogo.png" class="size-10" alt="Criotherm Logo" />
                </NuxtLink>
                <NuxtLink href="https://www.criotherm.com/remotegate/" target="_blank"
                    class="text-green-800 hover:text-green-600 visited:text-purple-400">
                    <p class="justify-self-end underline">scopri remoteGATE </p>
                </NuxtLink>
            </div>
        </div>
        <USeparator class="bg-accented" size="md" />
        <slot />
    </UContainer>
</template>

<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'
import { useUserStore } from '@/stores/user'
import { USeparator } from '#components'
// import SideBar from '~/components/SideBar.vue'
const user = useUserStore()
user.loadFromStorage()
const colorMode = useColorMode()

onMounted(() => {
    if (colorMode.value !== colorMode.preference) {
        colorMode.preference = colorMode.value
    }
})

function useWindowWidth() {
    const width = ref(window.innerWidth)

    const updateWidth = () => {
        width.value = window.innerWidth
    }

    onMounted(() => {
        window.addEventListener('resize', updateWidth)
    })

    onUnmounted(() => {
        window.removeEventListener('resize', updateWidth)
    })

    return width
}
var dWidth = ref(useWindowWidth())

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
        icon: 'lucide:user-cog',
        to: `/utenti/${user.username}`
    },
    {
        label: 'Reset Password',
        icon: 'lucide:refresh-cw',
        to: '/passwordReset'
    },
    {
        label: 'Logout',
        icon: 'lucide:log-out',
        onSelect: () => {
            user.clearUser()
            navigateTo('/login')
        },
        class: 'cursor-pointer text-red-400'
    },
])
</script>

<style scoped></style>