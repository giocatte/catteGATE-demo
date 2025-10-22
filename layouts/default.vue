<template>
    <div v-if="!tenant.length" class="absolute top-0 h-screen w-screen size-full flex flex-col items-center justify-center">
        <UIcon name="lucide:loader" class="animate-spin bg-primary" size="40" />
    </div>
    <UContainer v-else-if="route.path" id="mainContainer"
        class="w-full overflow-x-hidden xl:fixed px-0 sm:px-0 lg:px-0 max-h-svh xl:max-h-none overflow-y-auto xl:overflow-y-hidden"
        :class="pathsToExclude.includes(route.path) || !openSlider
            ? 'xl:max-w-full xl:top-0 xl:left-0'
            : 'xl:max-w-[85vw] top-0 right-0 px-0 mx-0'">
        <NuxtImg v-if="bgImage.length" :src="bgImage" class="-z-10 size-full absolute top-0 left-0 object-center object-fill" draggable="false" />
        <Particles v-if="route.path === '/login'" />
        <div id="Layout" class="sticky top-0 left-0 bg-background w-full z-20">
            <div v-if="user.isAuthenticated">
                <!-- <SideBar class="not-xl:hidden fixed top-0 left-0 h-lvh z-30 w-[16.25vw]" /> -->
                <nav
                    class="w-full flex items-center justify-center bg-background-top shadow-[0px_2px_13px_0px_#00000024] h-10">

                    <UButton v-if="!openSlider" icon="lucide:menu" variant="ghost" size="xl" @click="toggleSlider()"
                        class="absolute top-0 left-0 md:left-16 p-0 m-2 bg-transparent cursor-pointer text-background" />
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
                    <!-- <div v-if="!$device.isMobile" id="navigation"
                        class="absolute top-0 left-16 flex flex-row items-center">
                        <Icon @click="$router.back()" class="cursor-pointer" size="24" name="lucide:chevron-left" />
                        <Icon @click="$router.forward()" class="cursor-pointer" size="24" name="lucide:chevron-right" />
                    </div> -->
                    <ClientOnly>
                        <NuxtImg :src="`/images/logo_remotegate_top${isDark ? '_bianco' : ''}.png`"
                            alt="Logo Remotegate" class="max-h-full lg:mr-8 py-1" format="webp" />
                    </ClientOnly>
                    <div v-if="!$device.isMobile"
                        class="absolute top-0 right-0 md:right-20 h-full flex flex-row items-center">
                        <UBadge v-if="utenteInSession.length" variant="soft" color="neutral" size="lg"
                            class="flex flex-row items-center gap-0.5 bg-transparent px-0">
                            <Icon name="lucide:user" />
                            <p>{{ utenteInSession }}</p>
                        </UBadge>
                        <!-- <UBadge variant="soft" color="neutral">
                            <NuxtTime :datetime="dataNow" locale="it-IT" hour-cycle="h24" hour="2-digit"
                                minute="2-digit" />
                        </UBadge> -->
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
import { useUserStore } from '@/stores/user'
import { useFiltersStore } from '@/stores/filters'
import { computed } from 'vue'
import { getNavigationItems } from '~/composables/navigationItems.client'
import Particles from '~/components/Particles.vue'

const route = useRoute()
const pathsToExclude = ['/login', '/passwordReset']

const { tenant } = useTenant()

const dataNow = ref(Date.now())
let clockInterval: NodeJS.Timeout;

const user = useUserStore()
const utenteInSession = ref('')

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
    clockInterval = setInterval(() => {
        dataNow.value = Date.now()
    }, 1000);
    if (colorMode.value !== colorMode.preference) {
        colorMode.preference = colorMode.value
    }
    if (user?.username.length) getUserInfo()
})
onUnmounted(() => {
    clearInterval(clockInterval)
})

const openSlider = ref(useDevice().isDesktop)
defineShortcuts({
    's': () => toggleSlider(),
    escape: () => openSlider.value = false
})

const toggleSlider = (() => openSlider.value = !openSlider.value)

const emit = defineEmits(['close'])
const navigationItems = computed(() => getNavigationItems((event, ...args) => {
    if (event === 'close' && !useDevice().isDesktop) {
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


const bgImage = computed(() => getBackgroundImg_Tenant())
const getBackgroundImg_Tenant = () => {
    // console.log("getBackgroundImg_Tenant:", tenant.value)
    switch (tenant.value) {
        case 'criomega':
            console.log(tenant.value)
            return '/images/criomega_bg.jpg'
        default:
            return ''
    }
}

</script>