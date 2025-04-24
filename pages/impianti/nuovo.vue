<template>
    <div class="border-t mt-6 pt-4">
        <NuxtLink to="/impianti" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
            <Icon name="ion:arrow-back" class="mr-1" />
            Torna alla lista impianti
        </NuxtLink>
        <h2 class="text-xl font-bold mb-2">Inserisci nuovo impianto</h2>

        <form @submit.prevent="inserisciNuovoImpianto" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input v-model="nuovo.nome" placeholder="Nome impianto" class="input" />
            <input v-model="nuovo.url" placeholder="URL impianto" class="input" />
            <input v-model="nuovo.percorsoiniziale" placeholder="Percorso iniziale" class="input" />
            <select v-model="nuovo.scheme" class="input">
                <option value="http">http</option>
                <option value="https">https</option>
            </select>
            <input v-model="nuovo.tipoimpianto" placeholder="Tipo impianto" class="input" />
            <input v-model="nuovo.commessa" placeholder="Commessa" class="input" />
            <input v-model="nuovo.cliente" placeholder="Cliente" class="input" />
            <input v-model="nuovo.stato" placeholder="Stato" class="input" />
            <input v-model="nuovo.scadenzaimpianto" type="date" class="input" />

            <!-- Campo idmobilerouter (opzionale: nascosto o visibile per debug) -->
            <input v-model="nuovo.idmobilerouter" type="text" class="input" readonly hidden />

            <div class="col-span-2">
                <button type="submit" class="button">Salva impianto</button>
            </div>
        </form>
    </div>
</template>

<script setup lang="ts">
import { onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const nuovo = reactive({
    nome: '',
    url: '',
    percorsoiniziale: '',
    scheme: 'https',
    tipoimpianto: '',
    commessa: '',
    cliente: '',
    stato: '',
    scadenzaimpianto: '',
    idmobilerouter: '' // nuovo campo da popolare
})

onMounted(async () => {
    try {
        const { data, error } = await useFetch<{ mac: string }>('/api/mobilerouter/nuovo', { method: 'POST' })
        if (!error.value && data.value?.mac) {
            nuovo.idmobilerouter = data.value.mac
        } else {
            console.warn('Errore generazione MAC:', error.value)
        }
    } catch (err) {
        console.error('Errore chiamata API mobilerouter:', err)
    }
})

async function inserisciNuovoImpianto() {
    const { data, error } = await useFetch('/api/impianti', {
        method: 'POST',
        body: nuovo
    })

    if (error.value) {
        alert('Errore inserimento: ' + error.value?.message)
    } else {
        alert('Impianto inserito con successo!')
        router.push('/impianti')
    }
}
</script>

<style scoped></style>