<template>
    <div class="contenitore_main">
        <div class="flex flex-col w-fit">
            <NuxtLink to="/impianti" class="backLink">
                <Icon name="ion:arrow-back" />
                <p class="w-fit text-sm">Torna alla lista impianti</p>
            </NuxtLink>
            <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Inserisci nuovo impianto</h1>
        </div>
        <form @submit.prevent="inserisciNuovoImpianto" class="flex flex-col gap-y-3 justify-center">
            <UInput required v-model="nuovo.nome" placeholder="Nome impianto" autofocus color="neutral" />
            <UInput required v-model="nuovo.url" placeholder="URL impianto" />
            <UInput v-model="nuovo.percorsoiniziale" placeholder="Percorso iniziale" />
            <USelect required v-model="nuovo.scheme" :items="['http', 'https']" placeholder="Schema" />
            <UInput required v-model="nuovo.tipoimpianto" placeholder="Tipo impianto" />
            <UInput required v-model="nuovo.commessa" placeholder="Commessa" />
            <UInput required v-model="nuovo.cliente" placeholder="Cliente" />
            <USelect required v-model="nuovo.stato" :items="['DA AVVIARE', 'ATTIVO', 'EXPIRED']" placeholder="Stato" />
            <UPopover>
                <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                    {{ modelValue ? df.format(modelValue.toDate()) : 'Scadenza impianto' }}
                </UButton>

                <template #content>
                    <UCalendar v-model="modelValue" class="p-2" />
                </template>
            </UPopover>

            <!-- Campo idmobilerouter (opzionale: nascosto o visibile per debug) -->
            <input v-model="nuovo.idmobilerouter" type="text" class="input" readonly hidden />

            <UButton type="submit" label="Crea impianto" color="success" variant="subtle" size="xl"
                class="justify-center font-semibold" trailing-icon="ion:checkmark-circle-outline" />
        </form>
    </div>
</template>

<script setup lang="ts">

import { onMounted, reactive, watch } from 'vue'
import { useRouter } from 'vue-router'
import { DateFormatter, getLocalTimeZone, now } from '@internationalized/date'

const df = new DateFormatter('it-IT', {
    dateStyle: 'medium'
})
// Inizializza la data con quella odierna
const modelValue = shallowRef(now(getLocalTimeZone()))

const router = useRouter()
const toast = useToast()

const nuovo = reactive({
    nome: '',
    url: '',
    percorsoiniziale: '',
    scheme: '',
    tipoimpianto: '',
    commessa: '',
    cliente: '',
    stato: '',
    scadenzaimpianto: '', // Associa qui la data selezionata
    idmobilerouter: '' // nuovo campo da popolare
})

// Associa la data selezionata a nuovo.scadenzaimpianto
watch(modelValue, (newDate) => {
    const jsDate = newDate.toDate()
    nuovo.scadenzaimpianto = jsDate.toISOString().split('T')[0] // YYYY-MM-DD
})


onMounted(async () => {
    try {
        const { data, error } = await useFetch<{ mac: string }>('/api/remotegate/mobilerouter/nuovo', { method: 'POST' })
        if (!error.value && data.value?.mac) {
            nuovo.idmobilerouter = data.value.mac
        } else {
            console.warn('Errore generazione MAC:', error.value)
            toast.add({
                title: 'Attenzione',
                description: `Generazione MAC fallita: ${error.value?.message}`,
                color: 'warning',
                icon: 'ion:warning-outline'
            })
        }
    } catch (err) {
        console.error('Errore chiamata API mobilerouter:', err)
        toast.add({
            title: 'Errore',
            description: `Chiamata API fallita: ${err}`,
            color: 'error',
            icon: 'ion:warning-outline'
        })
    }
})

async function inserisciNuovoImpianto() {
    const { data, error } = await useFetch('/api/remotegate/impianti', {
        method: 'POST',
        body: nuovo
    })

    if (error.value) {
        toast.add({
            title: 'Errore',
            description: `Inserimento fallito: ${error.value?.message}`,
            color: 'error',
            icon: 'ion:warning-outline'
        })
    } else {
        toast.add({
            title: 'Inserimento',
            description: 'Impianto inserito con successo!',
            color: 'success',
            icon: 'ion:checkmark-circle-outline'
        })
        router.push('/impianti')
    }
}
</script>

<style scoped></style>