<template>
    <div class="contenitore_main">
        <div class="flex flex-col w-fit">
            <NuxtLink to="/utenti" class="backLink">
                <Icon name="ion:arrow-back" />
                Torna agli utenti
            </NuxtLink>
            <h1 v-if="!loading && !pending" class="title">Utente <span class="font-normal italic" v-if="utente?.email">{{ utente.email
            }}</span></h1>
        </div>
        <div v-if="loading" class="text-center py-4">
            <img src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." />
        </div>

        <UAccordion v-if="$device.isMobile" v-model="openPanels" :items="utentiAccordion" :unmount-on-hide="false"
            type="multiple" class="cursor-pointer">
            <template #body="{ item }">
                <!-- Codice per sezione associati -->
                <template v-if="item.key === 'associati'">
                    <UInput v-model="filtroAssociati" placeholder="Cerca impianto associato..."
                        class="mb-2 w-full xl:w-2/5" leading-icon="i-lucide-search"
                        :ui="{ trailing: 'pe-2', base: 'pl-10' }">
                        <template v-if="filtroAssociati" #trailing>
                            <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
                                @click="filtroAssociati = ''" />
                        </template>
                    </UInput>
                    <div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5">
                        <UCard
                            v-for="impianto in impiantiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? impiantiAssociatiFiltrati.length : 10)"
                            :key="impianto.id"
                            :ui="{ root: 'border border-green-400 shadow-sm xl:min-w-3/5 xl:ml-8', body: 'p-1 xl:py-1.5 xl:px-2.5 flex items-center justify-between' }">
                            <template #default>
                                <p class="w-fit font-semibold xl:text-lg">{{ impianto.text }}</p>
                                <UButton icon="ion:close-circle-outline" color="error" variant="ghost"
                                    class="cursor-pointer" @click="aggiornaAssociazioni(impianto.id, false)" />
                            </template>
                        </UCard>
                    <UButton v-if="impiantiAssociatiFiltrati.length > 10" variant="solid" size="lg"
                        class="max-w-44 col-span-2 mt-5 place-self-center btn"
                        @click="mostraTuttiAssociati = !mostraTuttiAssociati">
                        {{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
                    </UButton>
                    </div>
                </template>

                <!-- Codice per sezione associabili -->
                <template v-else-if="item.key === 'associabili'">
                    <UInput v-model="filtroAssociabili" placeholder="Cerca impianto associabile..."
                        class="mb-2 w-full xl:w-2/5" leading-icon="i-lucide-search"
                        :ui="{ trailing: 'pe-2', base: 'pl-10' }">
                        <template v-if="filtroAssociabili" #trailing>
                            <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
                                @click="filtroAssociabili = ''" />
                        </template>
                    </UInput>
                    <div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5">
                        <UCard
                            v-for="impianto in impiantiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? impiantiAssociabiliFiltrati.length : 12)"
                            :key="impianto.id"
                            :ui="{ root: 'border border-blue-400 shadow-sm xl:min-w-3/5 xl:ml-8', body: 'p-1 xl:py-1.5 xl:px-2.5 flex items-center justify-between' }">
                            <template #default>
                                <p class="w-fit font-semibold xl:text-lg">{{ impianto.text }}</p>
                                <UButton icon="ion:add-circle-outline" color="success" variant="ghost"
                                    class="cursor-pointer" @click="aggiornaAssociazioni(impianto.id, true)" />
                            </template>
                        </UCard>
                    <UButton v-if="impiantiAssociabiliFiltrati.length > 12" variant="solid" size="lg"
                        class="max-w-44 col-span-2 mt-5 place-self-center btn"
                        @click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
                        {{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
                    </UButton>
                    </div>
                </template>
            </template>
        </UAccordion>

        <div v-else-if="!$device.isMobile" class="relative flex flex-row gap-x-10 mt-10">
            <div class="w-full flex flex-col justify-start items-center">
                <p class="text-xl font-semibold pb-5 mx-auto">Impianti Associati</p>
                <UInput v-model="filtroAssociati" placeholder="Cerca impianto associato..." class="mb-2 w-4/5"
                    leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
                    <template v-if="filtroAssociati" #trailing>
                        <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
                            @click="filtroAssociati = ''" />
                    </template>
                </UInput>
                <div class="grid grid-cols-2 gap-2.5 mt-5">
                    <UCard
                        v-for="impianto in impiantiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? impiantiAssociatiFiltrati.length : 10)"
                        :key="impianto.id" :ui="{ body: 'py-1.5 px-2.5 flex items-center justify-between' }">
                        <template #default>
                            <p class="font-semibold text-base text-ellipsis line-clamp-1 max-w-full">{{ impianto.text }}</p>
                            <UButton icon="ion:close-circle-outline" color="error" variant="ghost"
                                class="cursor-pointer" @click="aggiornaAssociazioni(impianto.id, false)" />
                        </template>
                    </UCard>
                    <UButton v-if="impiantiAssociatiFiltrati.length > 10" variant="solid" size="lg"
                        class="max-w-44 col-span-2 mt-5 place-self-center btn"
                        @click="mostraTuttiAssociati = !mostraTuttiAssociati">
                        {{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
                    </UButton>
                </div>
            </div>

            <div class="w-full flex flex-col justify-start items-center">
                <p class="text-xl font-semibold pb-5 mx-auto">Impianti Associabili</p>
                <UInput v-model="filtroAssociabili" placeholder="Cerca impianto associabile..." class="mb-2 w-4/5"
                    leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
                    <template v-if="filtroAssociabili" #trailing>
                        <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
                            @click="filtroAssociabili = ''" />
                    </template>
                </UInput>
                <div class="grid grid-cols-2 gap-2.5 mt-5">
                    <UCard
                        v-for="impianto in impiantiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? impiantiAssociabiliFiltrati.length : 12)"
                        :key="impianto.id" :ui="{ body: 'py-1.5 px-2.5 flex items-center justify-between' }">
                        <template #default>
                            <p class="font-semibold text-base text-ellipsis line-clamp-1 max-w-full">{{ impianto.text }}</p>
                            <UButton icon="ion:add-circle-outline" color="success" variant="ghost"
                                class="cursor-pointer" @click="aggiornaAssociazioni(impianto.id, true)" />
                        </template>
                    </UCard>
                    <UButton v-if="impiantiAssociabiliFiltrati.length > 12" variant="solid" size="lg"
                        class="max-w-44 col-span-2 mt-5 place-self-center btn"
                        @click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
                        {{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
                    </UButton>
                </div>
            </div>
        </div>

    </div>
</template>

<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui'

const route = useRoute()
const username = route.params.username as string
const loading = ref(true)
const impiantiAssociati = ref<any[]>([])
const impiantiAssociabili = ref<any[]>([])
const toast = useToast()

const mostraTuttiAssociati = ref(false)
const mostraTuttiAssociabili = ref(false)

const filtroAssociati = ref('')
const filtroAssociabili = ref('')

const utentiAccordion: AccordionItem[] = [
    { key: 'associati', label: 'Impianti associati', icon: 'ion:ios-link' },
    { key: 'associabili', label: 'Impianti associabili', icon: 'ion:color-wand-outline' }
]
const openPanels = ref('0')
const impiantiAssociatiFiltrati = computed(() =>
    impiantiAssociati.value.filter(i => i.text.toLowerCase().includes(filtroAssociati.value.toLowerCase()))
)

const impiantiAssociabiliFiltrati = computed(() =>
    impiantiAssociabili.value.filter(i => i.text.toLowerCase().includes(filtroAssociabili.value.toLowerCase()))
)

const { data: utente, pending, error } = await useAsyncData(() =>
    $fetch<{
        username: string
        nome: string
        cognome: string
        email: string
        categoria: string
        societa: string
        valido: boolean
        usernameresponsabile: string
    }>(`/api/remotegate/utenti/${username}`)
)

onMounted(async () => {
    const username = route.params.username
    try {
        const { data: associati } = await useFetch(`/api/remotegate/utenti/${username}/impianti`, { params: { associati: true } })
        const { data: associabili } = await useFetch(`/api/remotegate/utenti/${username}/impianti`, { params: { associati: false } })

        if (Array.isArray(associati.value)) impiantiAssociati.value = associati.value
        if (Array.isArray(associabili.value)) impiantiAssociabili.value = associabili.value
    } finally {
        loading.value = false
    }
})

async function aggiornaAssociazioni(url: string, associare: boolean) {
    const username = route.params.username
    const body = associare ? { add: [url] } : { del: [url] }

    const { data, error } = await useFetch(`/api/remotegate/utenti/${username}/impianti`, {
        method: 'POST',
        body
    })

    if (!error.value && data.value?.success) {
        if (associare) {
            const impianto = impiantiAssociabili.value.find(i => i.id === url)
            if (impianto) {
                impiantiAssociati.value.push(impianto)
                impiantiAssociabili.value = impiantiAssociabili.value.filter(i => i.id !== url)
                toast.add({ title: 'Associazione riuscita', description: `Impianto ${impianto.id} associato a '${utente.value?.email}'`, color: 'success' })
            }
        } else {
            const impianto = impiantiAssociati.value.find(i => i.id === url)
            if (impianto) {
                impiantiAssociabili.value.push(impianto)
                impiantiAssociati.value = impiantiAssociati.value.filter(i => i.id !== url)
                toast.add({ title: 'Dissociazione riuscita', description: `Impianto ${impianto.id} dissociato da '${utente.value?.email}'`, color: 'success' })
            }
        }
    } else {
        toast.add({ title: 'Operazione fallita', description: `Errore nell'operazione di ${associare ? 'associazione' : 'dissociazione'}: impianto: ${error.value?.message}`, color: 'error' })
    }
}
</script>