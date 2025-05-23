<template>
    <UContainer class="w-full"
        :class="!pathsToExclude.includes(useRoute().path) ? 'xl:max-w-[80vw] xl:fixed xl:top-0 xl:right-0' : ''">
        <div id="Layout" class="sticky top-0 left-0 bg-background w-full py-1.5 z-20">
            <div v-if="user.isAuthenticated">
                <SideBar class="hidden xl:inline-flex fixed top-0 left-0 h-lvh z-30 w-[20vw]" />
                <nav class="w-full flex flex-row justify-between items-center">
                    <p class="text-lg font-bold text-center">
                        {{ route.path.includes('mobilerouter') ? 'Mobile Router Manager' : 'Remotegate' }}
                    </p>
                    <NuxtLink to="/impianti" class="flex items-center justify-center">
                        <img src="/images/logo.png" alt="Logo Remotegate" class="size-10">
                    </NuxtLink>
                    <!-- <UBadge :label="user.username" icon="lucide:user" color="neutral" size="md" variant="outline" /> -->
                    <USlideover class="xl:hidden" v-model:open="openMobileSideBar" @close="openMobileSideBar = false"
                        title="Menu" description="Testo menu">
                        <UButton icon="lucide:menu" color="primary" variant="ghost" size="xl" />

                        <template #body>
                            <ClientOnly v-if="!colorMode?.forced">
                                <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" color="neutral"
                                    variant="ghost" class="absolute right-16 top-4" @click="isDark = !isDark" />

                                <template #fallback>
                                    <div class="size-8" />
                                </template>
                            </ClientOnly>
                            <UNavigationMenu :items="itemsMobile" orientation="vertical" highlight
                                highlight-color="neutral" />
                        </template>
                        <template #footer>
                            Remotegate v2.0.0
                        </template>
                    </USlideover>
                </nav>
            </div>
            <div v-else class="w-full flex justify-between items-center">
                <ClientOnly v-if="!colorMode?.forced">
                    <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" color="neutral" variant="ghost"
                        class="absolute left-16" @click="isDark = !isDark" />

                    <template #fallback>
                        <div class="absolute left-10 size-8" />
                    </template>
                </ClientOnly>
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
import { useUserStore } from '@/stores/user'
import { USeparator } from '#components'

import { computed } from 'vue'
import type { NavigationMenuItem } from '@nuxt/ui'
const route = useRoute()
const pathsToExclude = ['/login', '/passwordReset']

const user = useUserStore()
user.loadFromStorage()

const openMobileSideBar = ref(false)

const colorMode = useColorMode()
const isDark = computed({
    get() {
        return colorMode.value === 'dark'
    },
    set(_isDark) {
        colorMode.preference = _isDark ? 'dark' : 'light'
    }
})

onMounted(() => {
    if (colorMode.value !== colorMode.preference) {
        colorMode.preference = colorMode.value
    }
})

const itemsMobile = computed(getItems)

function getItems(): NavigationMenuItem[] {
    if (user.isSuperAdmin) {
        return [
            {
                label: "Impianti",
                icon: 'lucide:network',
                defaultOpen: true,
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                    },
                    {
                        label: 'Nuovo impianto',
                        to: "/impianti/nuovo",
                        description: 'Crea un nuovo impianto',
                        icon: 'lucide:plus',
                    }
                ]
            },
            {
                label: "Utenti",
                icon: 'lucide:users',
                defaultOpen: true,
                children: [
                    {
                        label: 'Lista utenti',
                        to: "/utenti",
                        description: 'Visualizza la lista degli utenti',
                        icon: 'lucide:list'
                    },
                    {
                        label: 'Nuovo utente',
                        to: "/utenti/nuovo",
                        description: 'Crea un nuovo utente',
                        icon: 'lucide:plus'
                    }
                ]
            },
            {
                label: user.username,
                icon: 'lucide:user',
                class: 'font-bold',
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog'
                    },
                    {
                        label: "Password Reset",
                        to: "/passwordReset",
                        icon: 'lucide:refresh-cw'
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: 'text-error',
                        async onSelect() {
                            if (mrUser.isAuthenticated) mrUser.clearUser()
                            user.clearUser()
                        }
                    }
                ]
            },
            { slot: 'separetor' as const },
            {
                label: 'Mobile Router Manager',
                icon: 'ion:arrow-graph-up-right',
                defaultOpen: true,
                children: [
                    {
                        label: 'Dispositivi',
                        icon: 'lucide:router',
                        children: [
                            {
                                label: 'Lista Dispositivi',
                                to: "/mobilerouter/dispositivi",
                                description: 'Visualizza la lista dei dispositivi',
                                icon: 'lucide:list'
                            },
                            {
                                label: 'Nuovo',
                                to: "/mobilerouter/dispositivi/nuovo",
                                description: 'Crea un nuovo dispositivo',
                                icon: 'lucide:plus'
                            }]
                    },
                    {
                        label: 'Utenti',
                        icon: 'lucide:users',
                        children: [
                            {
                                label: 'Lista Utenti',
                                to: "/mobilerouter/utenti",
                                description: 'Visualizza la lista dei dispositivi',
                                icon: 'lucide:list'
                            },
                            {
                                label: 'Nuovo',
                                to: "/mobilerouter/utenti/nuovo",
                                description: 'Crea un nuovo utente',
                                icon: 'lucide:plus'
                            }
                        ]
                    },
                    {
                        label: mrUser.username,
                        icon: 'lucide:user',
                        class: 'font-bold',
                        children: [
                            {
                                label: "Profilo",
                                to: "/mobilerouter/utenti" + mrUser.username,
                                icon: 'lucide:user-cog'
                            },
                            {
                                label: "Password Reset",
                                to: "/mobilerouter/passwordReset",
                                icon: 'lucide:refresh-cw'
                            },
                            {
                                label: "Logout",
                                to: "/mobilerouter/login",
                                icon: 'lucide:log-out',
                                class: 'text-error',
                                async onSelect() {
                                    mrUser.clearUser()
                                }
                            }
                        ]
                    }
                ]
            }
        ] satisfies NavigationMenuItem[]
    }
    else if (user.isAdmin) {
        return [
            {
                label: "Impianti",
                icon: 'lucide:network',
                defaultOpen: true,
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    },
                    {
                        label: 'Nuovo impianto',
                        to: "/impianti/nuovo",
                        description: 'Crea un nuovo impianto',
                        icon: 'lucide:plus',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    }
                ]
            },
            {
                label: "Utenti",
                icon: 'lucide:users',
                defaultOpen: true,
                children: [
                    {
                        label: 'Lista utenti',
                        to: "/utenti",
                        description: 'Visualizza la lista degli utenti',
                        icon: 'lucide:list',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    },
                    {
                        label: 'Nuovo utente',
                        to: "/utenti/nuovo",
                        description: 'Crea un nuovo utente',
                        icon: 'lucide:plus',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    }
                ]
            },
            {
                label: "Account - " + user.username,
                icon: 'lucide:user',
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    },
                    {
                        label: "Password Reset",
                        to: "/passwordReset",
                        icon: 'lucide:refresh-cw',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: 'text-error',
                        async onSelect() {
                            user.clearUser()
                            await navigateTo('/login')
                            openMobileSideBar.value = false
                        }
                    }
                ]
            },
        ] satisfies NavigationMenuItem[]
    } else {
        return [
            {
                label: "Impianti",
                icon: 'lucide:network',
                defaultOpen: true,
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    },
                ]
            },
            {
                label: "Account - " + user.username,
                icon: 'lucide:user',
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    },
                    {
                        label: "Password Reset",
                        to: "/passwordReset",
                        icon: 'lucide:refresh-cw',
                        onSelect() {
                            openMobileSideBar.value = false
                        }
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: 'text-error',
                        async onSelect() {
                            user.clearUser()
                            await navigateTo('/login')
                            openMobileSideBar.value = false
                        }
                    }
                ]
            },
        ] satisfies NavigationMenuItem[]
    }
};
</script>

<style scoped></style>