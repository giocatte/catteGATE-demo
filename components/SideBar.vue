<template>
    <div class="flex flex-row items-start justify-start">
        <div id="SideBar" class="relative w-full h-full bg-accented animate__animated pt-14 pr-2.5"
            :class="sideBarOpen ? 'animate__slideInLeft' : 'animate__slideOutLeft'">

            <ClientOnly v-if="!colorMode?.forced">
                <UButton :icon="isDark ? 'i-lucide-moon' : 'i-lucide-sun'" color="neutral" variant="link"
                    class="absolute left-2.5 top-3" @click="isDark = !isDark" />

                <template #fallback>
                    <div class="size-8" />
                </template>
            </ClientOnly>
            <UNavigationMenu :items="items" orientation="vertical" highlight highlight-color="neutral" />
        </div>
        <div>
            <UButton color="neutral" variant="ghost"
                :icon="sideBarOpen ? 'lucide:panel-left-close' : 'lucide:panel-left-open'"
                class="mt-3 cursor-pointer sideBarController" :class="sideBarOpen ? 'absolute left-0 right' : 'left'"
                @click="sideBarOpen = !sideBarOpen" />
        </div>
    </div>
</template>

<script setup lang="ts">
import 'animate.css'
import { getNavigationItems_Manual } from '~/server/utils/navigation'
import { ref, computed } from 'vue'

const colorMode = useColorMode()

const isDark = computed({
    get() {
        return colorMode.value === 'dark'
    },
    set(_isDark) {
        colorMode.preference = _isDark ? 'dark' : 'light'
    }
})

const props = defineProps({
    username: {
        type: String,
        required: true
    }
});

const sideBarOpen = ref(true);

// Ottieni dinamicamente le route visibili nel menu
const items = computed(() => {
    return getNavigationItems_Manual(props.username);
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
        -webkit-transform: translateX(-13vw);
        transform: translateX(-13vw);
    }
}

@-webkit-keyframes slide-right {
    0% {
        -webkit-transform: translateX(0);
        transform: translateX(0);
    }

    100% {
        -webkit-transform: translateX(13vw);
        transform: translateX(13vw);
    }
}

@keyframes slide-right {
    0% {
        -webkit-transform: translateX(0);
        transform: translateX(0);
    }

    100% {
        -webkit-transform: translateX(13vw);
        transform: translateX(13vw);
    }
}
</style>
