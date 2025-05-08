<template>
    <div class="contenitore_main">
        <div class="flex flex-col w-fit">
            <NuxtLink to="/utenti" class="backLink">
                <Icon name="ion:arrow-back" />
                <p class="w-fit text-sm">Torna agli utenti</p>
            </NuxtLink>
            <h1 v-if="!loading" class="w-fit text-2xl font-bold text-green-600">
                Utente {{ username }}
            </h1>
        </div>
        <div v-if="loading" class="text-center py-4">
            <img src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." />
        </div>

        <div v-else class="flex flex-col gap-y-4">
            <UAccordion v-model="openPanels" :items="utentiAccordion" :unmount="false" type="multiple" >
                <template #body="{ item }">
                    <!-- Codice per sezione associati -->
                    <template v-if="item.key === 'associati'">
                        <UInput v-model="filtroAssociati" placeholder="Cerca impianto associato..."
                            icon="i-lucide-search" class="mb-2 w-full" />
                        <div class="flex flex-col gap-y-1.5">
                            <UCard
                                v-for="impianto in impiantiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? impiantiAssociatiFiltrati.length : 10)"
                                :key="impianto.id"
                                :ui="{ root: 'border border-green-400 shadow-sm', body: 'p-1 flex items-center justify-between' }">
                                <template #default>
                                    <p class="w-fit font-semibold">{{ impianto.text }}</p>
                                    <UButton icon="ion:close-circle-outline" color="error" class="p-0"
                                        @click="aggiornaAssociazioni(impianto.id, false)" />
                                </template>
                            </UCard>
                            <UButton v-if="impiantiAssociatiFiltrati.length > 10" variant="ghost" size="sm"
                                class="mt-2 self-center" @click="mostraTuttiAssociati = !mostraTuttiAssociati">
                                {{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
                            </UButton>
                        </div>
                    </template>

                    <!-- Codice per sezione associabili -->
                    <template v-else-if="item.key === 'associabili'">
                        <UInput v-model="filtroAssociabili" placeholder="Cerca impianto associabile..."
                            icon="i-lucide-search" class="mb-2 w-full" />
                        <div class="flex flex-col gap-y-1.5">
                            <UCard
                                v-for="impianto in impiantiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? impiantiAssociabiliFiltrati.length : 12)"
                                :key="impianto.id"
                                :ui="{ root: 'border border-blue-400 shadow-sm', body: 'p-1 flex items-center justify-between' }">
                                <template #default>
                                    <p class="w-fit font-semibold">{{ impianto.text }}</p>
                                    <UButton icon="ion:add-circle-outline" color="primary" class="p-0"
                                        @click="aggiornaAssociazioni(impianto.id, true)" />
                                </template>
                            </UCard>
                            <UButton v-if="impiantiAssociabiliFiltrati.length > 12" variant="ghost" size="sm"
                                class="mt-2 self-center" @click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
                                {{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
                            </UButton>
                        </div>
                    </template>
                </template>
            </UAccordion>

        </div>
    </div>
</template>

<script setup lang="ts">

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

const utentiAccordion = ref([
    { key: 'associati', label: 'Impianti associati', icon: 'ion:ios-link' },
    { key: 'associabili', label: 'Impianti associabili', icon: 'ion:color-wand-outline' }
])
const openPanels = ref(['associati'])
const impiantiAssociatiFiltrati = computed(() =>
    impiantiAssociati.value.filter(i => i.text.toLowerCase().includes(filtroAssociati.value.toLowerCase()))
)

const impiantiAssociabiliFiltrati = computed(() =>
    impiantiAssociabili.value.filter(i => i.text.toLowerCase().includes(filtroAssociabili.value.toLowerCase()))
)



onMounted(async () => {
    try {
        const { data: associati } = await useFetch(`/api/utenti/${username}/impianti`, { params: { associati: true } })
        const { data: associabili } = await useFetch(`/api/utenti/${username}/impianti`, { params: { associati: false } })

        if (Array.isArray(associati.value)) impiantiAssociati.value = associati.value
        if (Array.isArray(associabili.value)) impiantiAssociabili.value = associabili.value
    } finally {
        loading.value = false
    }
})

async function aggiornaAssociazioni(id: string, associare: boolean) {
    const body = associare ? { add: [id] } : { del: [id] }

    const { data, error } = await useFetch(`/api/utenti/${username}/impianti`, {
        method: 'POST',
        body
    })

    if (!error.value && data.value?.success) {
        if (associare) {
            const impianto = impiantiAssociabili.value.find(i => i.id === id)
            if (impianto) {
                impiantiAssociati.value.push(impianto)
                impiantiAssociabili.value = impiantiAssociabili.value.filter(i => i.id !== id)
                toast.add({ title: 'Associazione riuscita', description: `Impianto associato a ${username}`, color: 'primary' })
            }
        } else {
            const impianto = impiantiAssociati.value.find(i => i.id === id)
            if (impianto) {
                impiantiAssociabili.value.push(impianto)
                impiantiAssociati.value = impiantiAssociati.value.filter(i => i.id !== id)
                toast.add({ title: 'Rimozione riuscita', description: `Impianto dissociato da ${username}`, color: 'secondary' })
            }
        }
    } else {
        toast.add({ title: 'Errore', description: 'Errore nella modifica associazioni', color: 'error' })
    }
}
</script>