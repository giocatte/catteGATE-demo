<!-- pages/mobilerouter/index.vue -->
<template>
    <div class="contenitore_main">
        <div class="flex flex-row items-center justify-between">
            <h1 class="title">Gestione Mobile Router</h1>
        </div>
        <USeparator :ui="{ border: 'border-black' }" label="Filtri di ricerca" class="text-default" />

        <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            <UInput v-model="filtro" placeholder="MAC o Seriale" autofocus color="info" />
            <USelectMenu v-model="selectedStato" :items="autocomplete.stato" multiple placeholder="Seleziona stato"
                :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
            <USelectMenu v-model="selectedSito" :items="autocomplete.sito" multiple placeholder="Seleziona sito"
                :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
        </div>

        <div v-if="loading" class="text-center">
            <img src="/images/spinningball.gif" class="worker mx-auto" />
        </div>

        <USeparator v-if="!loading" :ui="{ border: 'border-black' }" :label="`Dispositivi trovati: ${total}`" />

        <div v-if="routerList.length" class="flex flex-col gap-y-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-8">
            <UCard v-for="router in routerList" :key="router.maclaninterna" variant="soft" :ui="{
                root: 'rounded-xl border-px',
                header: 'p-1.5 sm:px-8 lg:py-4 flex flex-row items-start justify-between pr-4 bg-background-top text-default rounded-t-xl',
                body: 'p-1.5 sm:px-8 lg:py-4 overflow-hidden grid grid-cols-12',
                footer: 'p-2 sm:px-8 lg:py-4'
            }">
                <template #header>
                    <div>
                        <UTooltip :text="router.maclaninterna">
                            <p class="text-md xl:text-lg text-ellipsis line-clamp-1">LAN MAC: <span class="font-bold">{{
                                router.maclaninterna }}</span></p>
                        </UTooltip>
                        <p class="text-xs xl:text-sm">Seriale: {{ router.seriale }}</p>
                    </div>
                    <UBadge :ui="{ base: 'ring-background/50 text-background' }" variant="outline">
                        {{ router.stato || 'N/D' }}
                    </UBadge>
                </template>

                <template #default>
                    <div class="col-span-8 flex flex-col gap-y-0.5">
                        <p class="text-sm">
                            Modello: <span class="font-semibold" v-if="router.modello">{{ router.modello }}</span>
                        </p>
                        <p class="text-sm">
                            Sito assegnato: <span class="font-semibold" v-if="router.sito">{{ router.sito }}</span>
                        </p>
                    </div>
                    <div class="col-start-11 flex flex-col justify-evenly">
                        <ULink :to="`/mobilerouter/dispositivi/${router.maclaninterna}`" class="cursor-pointer">
                            <UBadge icon="ion:edit" color="success" variant="soft" size="lg" />
                        </ULink>
                    </div>
                </template>
            </UCard>
        </div>

    <div class="mt-4 mb-6 flex items-center justify-center gap-5" :class="$device.isMobile ? 'flex-col' : 'flex-row'">
        <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" :show-edges="!$device.isMobile"
            :sibling-count="$device.isMobile ? 2 : 1" variant="soft" active-color="success" />
        <div class="flex flex-row items-center gap-1">
            <p>Elementi per Pagina</p>
            <UInputNumber v-model="pageSize" :step="3" :min="3" :max="total / 2" orientation="vertical"
                color="secondary" variant="soft" class="max-w-16" />
        </div>
    </div>
    </div>
</template>

<script setup lang="ts">
// definePageMeta({
//     middleware: 'mobilerouter-auth'
// })

import { ref, watch, onMounted, computed } from 'vue'

const filtro = ref('')
const selectedStato = ref<string[]>([])
const selectedSito = ref<string[]>([])
const page = ref(1)
const pageSize = ref(useDevice().isMobile ? 6 : 15)

const routerList = ref<any[]>([])
const total = ref(0)
const loading = ref(false)

// const pageCount = computed(() => Math.ceil(total.value / pageSize))

const autocomplete = ref({
    stato: [] as string[],
    sito: [] as string[],
})

watch([filtro, selectedSito, selectedStato, page, pageSize], fetchRouters)

onMounted(() => {
    fetchRouters()
    fetchAutocomplete()
})

async function fetchRouters() {
    loading.value = true
    try {
        const data = await $fetch('/api/mobilerouter/dispositivi', {
            params: {
                filtro: filtro.value,
                stato: selectedStato.value,
                sito: selectedSito.value,
                page: page.value,
                perPage: pageSize.value,
            }
        })
        routerList.value = data.data || []
        total.value = data.pagination?.total || 0
    } catch (e) {
        console.error('Errore fetch routers', e)
    } finally {
        loading.value = false
    }
}

async function fetchAutocomplete() {
    try {
        const data = await $fetch<{ stato?: string[]; sito?: string[] }>('/api/mobilerouter/dispositivi/autocomplete')
        autocomplete.value = {
            stato: data?.stato || [],
            sito: data?.sito || [],
        }
    } catch (e) {
        console.error('Errore fetch autocomplete', e)
    }
}
</script>
