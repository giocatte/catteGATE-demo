<template>
    <UContainer class="w-full overflow-hidden max-w-full p-0 m-0"
        :class="!pathsToExclude.includes(useRoute().path) ? 'xl:max-w-[83vw] xl:fixed xl:top-0 xl:right-0' : ''">
        <div id="Layout" class="sticky top-0 left-0 bg-background w-full z-20">
            <div v-if="user.isAuthenticated">
                <SideBar class="not-xl:hidden fixed top-0 left-0 h-lvh z-30 w-[16.25vw]" />
                <nav class="w-full grid grid-cols-3 items-center justify-items-center">
                    <p class="w-full text-lg font-bold">
                        {{ route.path.includes('mobilerouter') ? 'Mobile Router Manager' : 'Remotegate' }}
                    </p>
                    <NuxtLink to="/impianti" class="flex items-center justify-center size-fit">
                        <img src="/images/logo.png" alt="Logo Remotegate" class="size-10">
                    </NuxtLink>
                    <!-- <UBadge :label="user.username" icon="lucide:user" color="neutral" size="md" variant="outline" /> -->
                    <USlideover class="xl:hidden bg-default" v-model:open="openMobileSideBar"
                        @close="openMobileSideBar = false" :ui="{ header: 'min-h-14 py-0', close: 'mr-1' }">
                        <UButton icon="lucide:menu" color="primary" variant="ghost" size="xl"
                            class="justify-self-end mr-1" />

                        <template #title>
                            <ClientOnly v-if="!colorMode?.forced">
                                <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" color="neutral"
                                    variant="ghost" @click="isDark = !isDark" class="ml-1" />

                                <template #fallback>
                                    <div class="size-8" />
                                </template>
                            </ClientOnly>
                        </template>
                        <template #body>
                            <UNavigationMenu :items="itemsMobile" orientation="vertical" highlight
                                highlight-color="neutral" />
                        </template>
                        <template #footer>
                            Remotegate v2.0.0
                        </template>
                    </USlideover>
                </nav>
            </div>
            <div v-else class="w-full flex items-center bg-background-top">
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
                        <img src="/images/czlogo.png" class="size-14" alt="Criotherm Logo" />
                    </NuxtLink>
                </div>
                <NuxtLink href="https://www.criotherm.com/remotegate/" target="_blank"
                    class="text-green-800 hover:text-green-600 visited:text-purple-400 flex-1/3">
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
import { getNavigationItems } from '~/composables/navigationItems.client'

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
user.loadFromStorage()

const openMobileSideBar = ref(false)

onMounted(() => {
    if (colorMode.value !== colorMode.preference) {
        colorMode.preference = colorMode.value
    }
})

const emit = defineEmits(['close'])
const itemsMobile = computed(() => getNavigationItems(emit))

</script>

<style scoped></style>