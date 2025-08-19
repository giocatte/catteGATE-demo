<!-- pages/mobilerouter/dispositivi/index.vue -->
<template>
    <div class="contenitore_main">
        <div class="flex flex-row items-center justify-between">
            <h1 class="title">Gestione mobileROUTER</h1>
        </div>

        <!-- <USeparator :ui="{ border: 'border-transparent', label: 'text-background-top' }" label="Filtri di ricerca" /> -->
        <p class="found">Filtri di ricerca</p>

        <div class="flex flex-col items-center justify-center lg:flex-row gap-4">
            <ClientOnly>
                <USwitch v-model="onlineRouter" :default-value="onlineRouter" class="w-fit flex-1/12" label="Online"
                    :loading="loading" unchecked-icon="lucide:wifi-off" checked-icon="lucide:wifi" size="xl" />
                <template #fallback>
                    <div class="flex-1/12" />
                </template>
            </ClientOnly>
            <UInput v-model="serialeMac" placeholder="MAC o Seriale" autofocus class="w-full flex-3/12">
                <template #trailing>
                    <UButton v-if="serialeMac.length" icon="lucide:x" @click="serialeMac = ''"
                        class="rounded-full p-0.5" />
                </template>
            </UInput>
            <USelectMenu v-model="selectedStato" class="w-full flex-1/3" :items="autocomplete.stato" multiple
                placeholder="Seleziona stato" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
                :ui="{ input: 'pl-7' }" />
            <USelectMenu v-model="selectedSito" class="w-full flex-1/3" :items="autocomplete.sito" multiple
                placeholder="Seleziona sito" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
                :ui="{ input: 'pl-7' }" />
        </div>

        <p class="found mb-10">{{ `Dispositivi trovati: ${loading ? '' : total}` }}
            <Icon v-if="loading" name="eos-icons:three-dots-loading" />
        </p>

        <div v-if="loading" class="text-center">
            <NuxtImg src="/images/spinningball.gif" class="worker mx-auto" format="webp" />
        </div>

        <div v-if="routerList.length" class="flex flex-col gap-y-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-8">
            <UChip v-for="router in routerList" :key="router.maclaninterna"
                :color="router.ip_vpn ? 'success' : 'neutral'" inset
                :ui="{ base: 'ring-0 top-1.5 xl:top-2.5 right-1.5 xl:right-5 size-4 xl:size-6' }">
                <UCard variant="soft" :ui="{
                    root: 'w-full h-full bg-background-top/90 divide-none rounded-xl border-px',
                    header: 'relative p-1.5 sm:px-5 lg:py-4 flex flex-col items-start bg-background-top text-default rounded-t-xl',
                    body: 'p-1.5 sm:px-5 lg:py-4 overflow-hidden grid grid-cols-12',
                    footer: 'p-2 sm:px-5 lg:py-4'
                }">
                    <template #header>
                        <UTooltip :text="router.maclaninterna">
                            <p class="text-md xl:text-lg text-ellipsis line-clamp-1 max-w-full">LAN MAC: <span
                                    class="font-bold">{{
                                        router.maclaninterna }}</span></p>
                        </UTooltip>
                        <div class="w-full flex flex-row items-center justify-between">
                            <p class="text-xs xl:text-sm">Seriale: {{ router.seriale }}</p>
                            <UBadge :ui="{ base: 'ring-background/50 text-background' }" variant="outline">
                                {{ router.stato || 'N/D' }}
                            </UBadge>
                        </div>
                    </template>

                    <template #default>
                        <div class="col-span-8 flex flex-col gap-y-0.5 text-sm">
                            <p>
                                Modello: <span class="font-semibold" v-if="router.modello">{{ router.modello }}</span>
                            </p>
                            <p>
                                Sito assegnato: <span class="font-semibold" v-if="router.sito">{{ router.sito }}</span>
                            </p>
                            <p v-if="router.ip_vpn">Indirizzo Ip Lan: <span class="font-semibold">{{ router.ip_vpn
                            }}</span>
                            </p>
                            <p v-if="router.inizio_collegamento">
                                Inizio collegamento:
                                <NuxtTime :datetime="router.inizio_collegamento" locale="it-IT" class="font-semibold" />
                            </p>
                        </div>
                        <div class="col-start-12 justify-self-end flex flex-col justify-evenly">
                            <ULink :to="`/mobilerouter/dispositivi/${router.maclaninterna}`" class="cursor-pointer">
                                <UBadge icon="lucide:pencil" size="lg" variant="solid" color="warning"
                                    class="bg-yellow-500 text-background-top" />
                            </ULink>
                        </div>
                    </template>
                </UCard>
            </UChip>
        </div>


        <div class="mt-4 mb-2.5 xl:mt-8 xl:mb-0 flex items-center justify-center gap-x-5">
            <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" :show-edges="!$device.isMobile"
                :sibling-count="$device.isMobile ? 2 : 1" color="neutral" variant="soft" />
            <div>
                <UBadge color="neutral" variant="outline" class="flex flex-col xl:flex-row">
                    <span class="text-xs text-center">Righe/Pagina</span>
                    <UInputNumber v-model="pageSize" :min="9" :step="$device.isDesktop ? 3 : 1" :max="total"
                        orientation="vertical" variant="soft" class="max-w-16"
                        :ui="{ increment: '*:text-background', decrement: '*:text-background' }" />
                </UBadge>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import { useFiltersStore } from '@/stores/filters'

const filtriDispositivi = useFiltersStore().dispositivi

const serialeMac = ref(filtriDispositivi.serialeMac)
const onlineRouter = ref(filtriDispositivi.online)
const selectedStato = ref(filtriDispositivi.stato)
const selectedSito = ref(filtriDispositivi.sito)
const page = ref(filtriDispositivi.pagina)
const pageSize = ref(useDevice().isMobile ? 6 : 15)

watch(serialeMac, (val) => filtriDispositivi.serialeMac = val)
watch(selectedStato, (val) => filtriDispositivi.stato = val)
watch(selectedSito, (val) => filtriDispositivi.sito = val)
watch(page, (val) => filtriDispositivi.pagina = val)
watch(onlineRouter, (val) => {
    page.value = 1
    filtriDispositivi.online = val
})

const routerList = ref<any[]>([])
const total = ref(0)
const loading = ref(false)


const autocomplete = ref({
    stato: [] as string[],
    sito: [] as string[],
})

watch([serialeMac, onlineRouter, selectedSito, selectedStato, page, pageSize], fetchRouters)

const { start, finish } = useLoadingIndicator()
onMounted(() => {
    start({ force: true })
    fetchRouters()
    fetchAutocomplete()
    console.log("onlineRouter", onlineRouter.value)
    console.log("filtriDispositivi.online", filtriDispositivi.online)
})

async function fetchRouters() {
    loading.value = true
    try {
        const data = await $fetch('/api/mobilerouter/dispositivi', {
            params: {
                filtro: serialeMac.value,
                stato: selectedStato.value,
                sito: selectedSito.value,
                page: page.value,
                perPage: pageSize.value,
                online: onlineRouter.value ? 1 : 0 // oppure true/false se il tuo API lo gestisce
            }
        })
        routerList.value = data.data || []
        total.value = data.pagination?.total || 0
    } catch (e) {
        console.error('Errore fetch routers', e)
    } finally {
        loading.value = false
        finish()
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
