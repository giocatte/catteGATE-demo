<!-- pages/mobilerouter/index.vue -->
<template>
    <div class="relative contenitore_main">
        <div class="flex flex-row items-center justify-between mb-2">
            <h1 class="text-2xl text-info-700 font-bold">Gestione Mobile Router</h1>
            <UButton to="/mobilerouter/dispositivi/nuovo" label="Nuovo" icon="lucide:plus" variant="outline"
                color="info" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3 mb-4">
            <UInput v-model="filtro" placeholder="Codice o Serial Number" autofocus color="info" />
            <USelectMenu v-model="selectedStato" :items="autocomplete.stato" multiple placeholder="Seleziona stato"
                :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
            <USelectMenu v-model="selectedSito" :items="autocomplete.sito" multiple placeholder="Seleziona sito"
                :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
        </div>

        <div v-if="loading" class="text-center">
            <img src="/images/spinningball.gif" class="worker mx-auto" />
        </div>

        <USeparator v-if="!loading" :label="`Dispositivi trovati: ${total}`" color="info" />

        <div v-if="routerList.length" class="flex flex-col gap-y-3 lg:grid grid-cols-3 lg:gap-x-2.5">
            <UCard v-for="router in routerList" :key="router.maclaninterna" :ui="{
                root: 'rounded-md',
                header: 'p-1.5 sm:px-4 flex items-center justify-between bg-accented rounded-t-sm',
                body: 'p-1.5 sm:px-4 overflow-hidden grid grid-cols-10',
            }">
                <template #header>
                    <div>
                        <b class="text-md">{{ router.maclaninterna }}</b>
                        <p class="text-sm">{{ router.seriale }}</p>
                    </div>
                    <UBadge color="info" variant="soft">{{ router.stato || 'N/D' }}</UBadge>
                </template>

                <template #default>
                    <div class="col-span-9 flex flex-col gap-y-1">
                        <UBadge color="neutral" variant="outline">
                            Modello: <b v-if="router.modello">{{ router.modello }}</b>
                        </UBadge>
                        <UBadge color="neutral" variant="outline">
                            Sito assegnato: <b v-if="router.sito">{{ router.sito }}</b>
                        </UBadge>
                    </div>
                    <div class="col-start-11 flex flex-col justify-evenly">
                        <ULink :to="`/mobilerouter/dispositivi/${router.maclaninterna}`" class="cursor-pointer">
                            <UBadge icon="ion:edit" color="success" variant="soft" size="lg" />
                        </ULink>
                    </div>
                </template>
            </UCard>
        </div>

        <div class="mt-4 mb-6 flex items-center justify-center gap-x-5">
            <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" show-edges :sibling-count="1"
                color="secondary" variant="soft" active-color="info" />
            <div>
                <UInputNumber v-model="pageSize" :step="3" :min="3" :max="total" orientation="vertical"
                    color="secondary" variant="soft" class="max-w-16" />
                <UBadge label="Elementi per Pagina" variant="outline" color="neutral" />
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
const pageSize = ref(15)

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
