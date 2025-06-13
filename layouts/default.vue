<template>
    <UContainer class="w-full overflow-hidden max-w-full px-0 xl:m-0"
        :class="!pathsToExclude.includes(route.path) ? 'xl:max-w-full xl:fixed xl:top-0 xl:right-0' : ''">
        <Particles v-if="route.path === '/login'" />
        <div id="Layout" class="sticky top-0 left-0 bg-background w-full z-20">
            <div v-if="user.isAuthenticated">
                <!-- <SideBar class="not-xl:hidden fixed top-0 left-0 h-lvh z-30 w-[16.25vw]" /> -->
                <nav
                    class="w-full flex items-center justify-center bg-background-top shadow-[0px_2px_13px_0px_#00000024]">

                    <UButton icon="lucide:menu" variant="ghost" size="xl" @click="toggleSlider()"
                        class="absolute top-0 left-0 lg:left-16 p-0 m-2 bg-transparent cursor-pointer text-background" />
                    <USlideover v-model:open="openSlider" @close="toggleSlider()"
                        close-icon="lucide:x" side="left"
                        :ui="{ content: 'bg-sidebar lg:max-w-xs', header: 'min-h-[60px] py-0', close: 'mr-1 cursor-pointer' }">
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
                                highlight highlight-color="neutral" />
                        </template>
                        <template #footer>
                            Remotegate v2.0.0
                        </template>
                    </USlideover>
                    <img src="/images/logo_remotegate_orizz.png" alt="Logo Remotegate" class="lg:mr-8">
                    <!-- <NuxtLink to="/impianti" class="flex items-center justify-center size-fit">
                        <img src="/images/logo_remotegate_login.png" alt="Logo Remotegate" class="size-10">
                    </NuxtLink> -->
                    <!-- <UBadge :label="user.username" icon="lucide:user" color="neutral" size="md" variant="outline" /> -->
                </nav>
            </div>
            <div v-else class="w-full flex items-center bg-background-top px-10">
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
                        <img src="/images/czlogo.png" alt="Logo Remotegate" class="size-10">
                    </NuxtLink>
                </div>
                <NuxtLink href="https://www.criotherm.com/remotegate/" target="_blank"
                    class="text-green-800 hover:text-green-600 visited:text-purple-400 flex-1/3">
                    <p class="justify-self-end underline">scopri remoteGATE </p>
                </NuxtLink>
            </div>
        </div>
        <!-- <USeparator class="bg-accented" size="md" /> -->
        <UContainer class="lg:max-w-full lg:px-0 lg:mx-0">
            <slot />
        </UContainer>
    </UContainer>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import { computed } from 'vue'
import { getNavigationItems } from '~/composables/navigationItems.client'
import Particles from '~/components/Particles.vue'

const colorMode = useColorMode()
const isDark = computed({
    get() {
        return colorMode.value === 'dark'
    },
    set(_isDark) {
        colorMode.preference = _isDark ? 'dark' : 'light'
    }
})

const route = useRoute()
const pathsToExclude = ['/login', '/passwordReset']

const user = useUserStore()

const openSlider = ref(false)
defineShortcuts({
    s: () => toggleSlider()
})

const toggleSlider = (() => openSlider.value = !openSlider.value)

onMounted(() => {
    if (colorMode.value !== colorMode.preference) {
        colorMode.preference = colorMode.value
    }
})

const emit = defineEmits(['close'])
const navigationItems = computed(() => getNavigationItems((event, ...args) => {
    if (event === 'close') {
        toggleSlider()
    }
}))

const handleBtnDarkMode = (() => {
    isDark.value = !isDark.value
    toggleSlider()
})
</script>