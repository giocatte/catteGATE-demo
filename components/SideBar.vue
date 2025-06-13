<template>
    <div class="flex flex-row items-start justify-start">
        <div id="SideBar" class="relative bg-sidebar w-full h-full pt-[52px] px-2.5"
            :class="sideBarOpen ? 'animate__slideInLeft' : 'animate__slideOutLeft'">

            <ClientOnly v-if="!colorMode?.forced">
                <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" color="neutral" variant="ghost" size="xl"
                    class="absolute left-2.5 top-2 rounded-full w-fit h-fit p-2" @click="isDark = !isDark" />

                <template #fallback>
                    <div class="size-8" />
                </template>
            </ClientOnly>
            <!-- <USeparator color="primary" size="md" /> -->
            <UNavigationMenu :items="items" orientation="vertical" highlight highlight-color="primary" class="mt-6">
                <template #separator>
                    <USeparator color="info" class="m-2.5" />
                </template>
            </UNavigationMenu>
        </div>
        <!-- <UButton variant="ghost" :icon="sideBarOpen ? 'lucide:panel-left-close' : 'lucide:panel-left-open'" size="xl"
            :color="sideBarOpen ? 'neutral' : 'success'" class="mt-2 cursor-pointer sideBarController"
            :class="sideBarOpen ? 'absolute left-0 right' : 'left'" @click="sideBarOpen = !sideBarOpen" /> -->
        <UButton variant="ghost" icon="lucide:log-out" size="xl" color="neutral" class="absolute right-2 mt-2 cursor-pointer"
            @click="user.clearUser()" />
    </div>
</template>

<script setup lang="ts">
import 'animate.css'
// import { getNavigationItems_Manual } from '~/server/utils/navigation'
import { getNavigationItems } from '~/composables/navigationItems.client'
import { ref, computed } from 'vue'

const user = useUserStore()

const colorMode = useColorMode()

const isDark = computed({
    get() {
        return colorMode.value === 'dark'
    },
    set(_isDark) {
        colorMode.preference = _isDark ? 'dark' : 'light'
    }
})

const sideBarOpen = ref(true);
const emit = defineEmits(['close'])
// Ottieni dinamicamente le route visibili nel menu
const items = computed(() => {
    return getNavigationItems(emit);
    // console.log('items', navigationItems);
});
</script>

<style lang="scss">
.sideBarController {
    &.left {
        -webkit-animation: slide-left 1s both;
        animation: slide-left 1s both;
    }

    &.right {
        -webkit-animation: slide-right 1s both;
        animation: slide-right 1s both;
    }
}

@-webkit-keyframes slide-left {
    0% {
        -webkit-transform: translateX(0);
        transform: translateX(0);
    }

    100% {
        -webkit-transform: translateX(-15vw);
        transform: translateX(-15vw);
    }
}

@keyframes slide-left {
    0% {
        -webkit-transform: translateX(0);
        transform: translateX(0);
    }

    100% {
        -webkit-transform: translateX(-18vw);
        transform: translateX(-18vw);
    }
}

@-webkit-keyframes slide-right {
    0% {
        -webkit-transform: translateX(0);
        transform: translateX(0);
    }

    100% {
        -webkit-transform: translateX(17.5vw);
        transform: translateX(17.5vw);
    }
}

@keyframes slide-right {
    0% {
        -webkit-transform: translateX(0);
        transform: translateX(0);
    }

    100% {
        -webkit-transform: translateX(17.5vw);
        transform: translateX(17.5vw);
    }
}
</style>
