<template>
    <div class="contenitore_main p-4">
        <NuxtLink to="/utenti" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
            <Icon name="ion:arrow-back" class="mr-1" /> Torna agli utenti
        </NuxtLink>

        <h2 class="text-xl font-bold mb-4">Impianti associati all’utente {{ username }}</h2>

        <div v-if="loading" class="text-center py-4">
            <img src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." />
        </div>

        <div v-else>
            <h3 class="text-lg font-semibold mb-2 mt-6">Impianti già associati</h3>
            <div class="grid grid-cols-3 gap-4 mb-6">
                <UCard v-for="impianto in impiantiAssociati" :key="impianto.id"
                    :ui="{ root: 'border border-green-400 shadow-sm' }">
                    <template #header>
                        <div class="font-semibold">{{ impianto.text }}</div>
                    </template>
                    <template #default>
                        <button @click="aggiornaAssociazioni(impianto.id, false)">
                            <Icon name="ion:close-circle-outline" class="text-red-600 hover:text-red-800" size="20" />
                        </button>
                    </template>
                </UCard>
            </div>

            <h3 class="text-lg font-semibold mb-2">Impianti associabili</h3>
            <div class="grid grid-cols-3 gap-4">
                <UCard v-for="impianto in impiantiAssociabili" :key="impianto.id"
                    :ui="{ root: 'border border-blue-400 shadow-sm' }">
                    <template #header>
                        <div class="font-semibold">{{ impianto.text }}</div>
                    </template>
                    <template #default>
                        <button @click="aggiornaAssociazioni(impianto.id, true)">
                            <Icon name="ion:add-circle-outline" class="text-green-600 hover:text-green-800" size="20" />
                        </button>
                    </template>
                </UCard>
            </div>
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