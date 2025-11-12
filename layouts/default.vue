<template>
    <div v-if="!tenantRead"
        class="absolute top-0 h-screen w-screen size-full flex flex-col items-center justify-center">
        <UIcon name="lucide:loader" class="animate-spin bg-primary" size="40" />
    </div>
    <UContainer v-else-if="route.path" id="mainContainer" class="w-full overflow-x-hidden xl:fixed px-0 sm:px-0 lg:px-0"
        :class="pathsToExclude.includes(route.path) || !openSlider
            ? 'xl:max-w-full xl:top-0 xl:left-0'
            : 'xl:max-w-[85vw] top-0 right-0 px-0 mx-0'">
        <Particles v-if="route.path === '/login'" />
        <div id="Layout" class="bg-background w-full z-20">
            <div v-if="user.isAuthenticated">
                <!-- <SideBar class="not-xl:hidden fixed top-0 left-0 h-lvh z-30 w-[16.25vw]" /> -->
                <nav
                    class="relative w-full grid grid-cols-3 grid-rows-1 grid-flow-col justify-items-center bg-background-top shadow-[0px_2px_13px_0px_#00000024] h-10 px-4 sm:px-6 lg:px-8 xl:pl-20 xl:pr-[92px]">

                    <UButton v-if="!openSlider" icon="lucide:menu" variant="ghost" size="xl" @click="toggleSlider()"
                        class="justify-self-start p-0 bg-transparent cursor-pointer text-background" />
                    <span v-else class="bg-transparent" />
                    <USlideover :dismissible="!$device.isDesktop" :overlay="!$device.isDesktop"
                        :modal="!$device.isDesktop" v-model:open="openSlider" @close="toggleSlider()"
                        close-icon="lucide:x" side="left"
                        :ui="{ content: 'bg-sidebar max-w-[75vw] lg:min-w-2xs lg:max-w-[15vw]', header: 'min-h-10 py-0 items-center sm:px-4', body: 'sm:p-4', close: 'top-auto mr-1 cursor-pointer', footer: 'block' }">
                        <template #title>
                            <ClientOnly v-if="!colorMode?.forced">
                                <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" color="neutral"
                                    variant="ghost" @click="handleBtnDarkMode" class="ml-1" />

                                <template #fallback>
                                    <div class="size-8" />
                                </template>
                            </ClientOnly>
                        </template>
                        <template #body>
                            <UNavigationMenu v-if="user.username" :items="navigationItems" orientation="vertical"
                                highlight highlight-color="primary" color="primary"
                                :ui="{ link: 'not-data-active:text-default/65' }" />
                        </template>
                        <template #footer>
                            <p class="w-full text-sm">remoteGATE {{ version }}</p>
                            <NuxtLink class="flex flex-row w-full h-5" to="https://www.criotherm.com" target="_blank">
                                <ClientOnly>
                                    <NuxtImg :src="`/images/powered_by_${isDark ? 'bianco' : 'nero'}_menu.png`"
                                        alt="powered by CZplus" format="webp" />
                                </ClientOnly>
                            </NuxtLink>
                        </template>
                    </USlideover>
                    <ClientOnly>
                        <NuxtImg :src="`/images/logo_remotegate_top${isDark ? '_bianco' : ''}.png`"
                            alt="Logo Remotegate" class="max-h-full py-1" format="webp" />
                    </ClientOnly>
                    <!-- <div class="w-24 h-full py-1 flex flex-row justify-center">
                        <USeparator orientation="vertical" class="h-svh w-4" color="error" />
                    </div> -->
                    <div v-if="!$device.isMobile" class="justify-self-end h-full flex flex-row items-center">
                        <!-- <UContextMenu :items="contextItems"> -->
                            <UBadge v-if="utenteInSession.length" variant="soft" color="neutral" size="lg"
                                class="flex flex-row items-center gap-0.5 bg-transparent px-0">
                                <Icon name="lucide:user" />
                                <p>{{ utenteInSession }}</p>
                            </UBadge>
                        <!-- </UContextMenu> -->
                    </div>
                </nav>
            </div>

            <div v-else class="w-full flex items-center bg-background-top px-1.5 xl:px-10">
                <ClientOnly v-if="!colorMode?.forced">
                    <div class="flex-1/3">
                        <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" color="neutral" variant="ghost"
                            class="" @click="isDark = !isDark" />
                    </div>

                    <template #fallback>
                        <div class="absolute left-10 size-8" />
                    </template>
                </ClientOnly>
                <div class="flex-1/3 flex justify-center">
                    <NuxtLink href="https://www.criotherm.com" target="_blank">
                        <ClientOnly>
                            <NuxtImg :src="`/images/powered_by_${isDark ? 'bianco' : 'nero'}_top.png`"
                                alt="powered by CZplus" class="h-10" format="webp" />
                        </ClientOnly>
                    </NuxtLink>
                </div>
                <div class="flex-1/3 flex justify-end">
                    <UButton :label="$device.isMobile ? 'remoteGATE' : 'scopri remoteGATE'"
                        to="https://www.criotherm.com/remotegate/" target="_blank" icon="lucide:circle-help"
                        class="text-default bg-transparent border not-dark:border-black dark:border-white px-1.5 py-0.5" />
                </div>
            </div>
        </div>
        <!-- <USeparator class="bg-accented" size="md" /> -->
        <UContainer class="max-w-full xl:px-0 xl:mx-0 mb-2.5">
            <slot />
        </UContainer>
    </UContainer>
</template>

<script setup lang="ts">
const version = 'v2.0.0'
import type { ContextMenuItem } from '@nuxt/ui'
import { useUserStore } from '@/stores/user'
import { useFiltersStore } from '@/stores/filters'
import { computed } from 'vue'
import { getNavigationItems } from '~/composables/navigationItems.client'
import Particles from '~/components/Particles.vue'
import { useTenant } from '~/composables/Tenant'

const route = useRoute()
const pathsToExclude = ['/login', '/passwordReset']
const tenantRead = ref(false)
const { tenant } = useTenant()

const user = useUserStore()
const utenteInSession = ref('')
// const contextItems = ref<ContextMenuItem[]>([
//     { label: 'Profilo', type: 'link', icon: 'lucide:user-cog', to: '/profile' },
//     { label: 'Cambio password', type: 'link', icon: 'lucide:refresh-ccw', to: '/cambioPassword' },
//     { label: 'Logout', type: 'link', icon: 'lucide:log-out', onSelect: () => user.clearUser() },
// ])

const colorMode = useColorMode()
const isDark = computed({
    get() {
        return colorMode.value === 'dark'
    },
    set(_isDark) {
        colorMode.preference = _isDark ? 'dark' : 'light'
    }
})

const { isDesktop } = useDevice()
const openSlider = ref(isDesktop)
const viewPort = ref(import.meta.client ? window.innerWidth : 0)

onMounted(() => {
    window.addEventListener('resize', () => viewPort.value = window.innerWidth)
    if (colorMode.value !== colorMode.preference) {
        colorMode.preference = colorMode.value
    }
    if (user?.username.length) getUserInfo()
    if (tenant.value) tenantRead.value = true
})
onUnmounted(() => {
    window.removeEventListener('resize', () => viewPort.value = window.innerWidth)
})

defineShortcuts({
    's': () => toggleSlider(),
    escape: () => openSlider.value = false
})

const toggleSlider = (() => openSlider.value = !openSlider.value)

const emit = defineEmits(['close'])
const navigationItems = computed(() => getNavigationItems((event, ...args) => {
    if (event === 'close' && (!isDesktop || viewPort.value < 1280)) {
        toggleSlider()
    }
}))

const handleBtnDarkMode = (() => {
    isDark.value = !isDark.value
    useDevice().isMobile ? toggleSlider() : null
})

watch(() => route.fullPath,
    async (newPath, oldPath) => {
        if (!oldPath) return;
        const filtri = useFiltersStore()
        const filterPaths = ['impianti', 'utenti', 'dispositivi', 'certificati', 'logsAccessi']

        const oldSection = filterPaths.find(path => oldPath?.startsWith(`/${path}`) || oldPath?.startsWith(`/mobilerouter/${path}`))
        const newSection = filterPaths.find(path => newPath.startsWith(`/${path}`) || oldPath?.startsWith(`/mobilerouter/${path}`))

        // Se stai uscendo da una sezione che ha filtri, e andando in una che non è la stessa
        if (oldSection && oldSection !== newSection) {
            filtri.resetFilters(oldSection as 'impianti' | 'utenti' | 'dispositivi' | 'certificati' | 'logsAccessi')
        }
    }
)

watch(() => user.username, () => getUserInfo())

const getUserInfo = (async () => {
    if (!user.username) return
    const userInfo = localStorage.getItem('userinfo')
    if (userInfo?.length) utenteInSession.value = userInfo || ''
    else {
        const data = await $fetch<{ nome: string, cognome: string }>(`/api/remotegate/utenti/${user.username}`)
        if (data.nome || data.cognome) utenteInSession.value = `${data.nome} ${data.cognome}`
        else utenteInSession.value = user.email
        localStorage.setItem('userinfo', utenteInSession.value)
    }
})

</script>