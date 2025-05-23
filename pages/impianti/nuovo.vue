<template>
    <div class="contenitore_main">
        <div class="flex flex-col w-fit gap-y-2">
            <NuxtLink to="/impianti" class="backLink">
                <Icon name="ion:arrow-back" />
                <p class="w-fit text-sm">Torna alla lista impianti</p>
            </NuxtLink>
            <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Inserisci nuovo impianto</h1>
        </div>
        <UContainer>
            <form @submit.prevent="inserisciNuovoImpianto"
                class="flex flex-col gap-y-3 justify-center lg:grid lg:grid-cols-2 lg:gap-x-5">
                <UFormField required label="Router:">
                    <USelect :items="availableRouters" v-model="nuovo.idmobilerouter"
                        @change="nuovo.url = nuovo.idmobilerouter" value-key="maclaninterna" label-key="maclaninterna"
                        class="w-full">
                        <template #item="{ item }">
                            <div class="flex flex-row items-center gap-x-3.5">
                                <div>Mac interna:
                                    <UBadge :label="item.maclaninterna" color="info" variant="outline"
                                        class="min-w-[16ch] justify-center" />
                                </div>
                                <div>Seriale:
                                    <UBadge :label="item.seriale" color="neutral" variant="outline"
                                        class="min-w-[16ch] justify-center" />
                                </div>
                                <div>Sito:
                                    <UBadge :label="item.sito" color="neutral" variant="outline"
                                        class="min-w-[16ch] justify-center" />
                                </div>
                            </div>
                        </template>
                    </USelect>
                </UFormField>
                <UFormField required label="Nome impianto">
                    <UInput required v-model="nuovo.nome" placeholder="Nome impianto" class="w-full" />
                </UFormField>
                <UFormField required label="URL impianto">
                    <UInput required v-model="nuovo.url" placeholder="URL impianto" class="w-full" />
                </UFormField>
                <UFormField label="Dettaglio URL">
                    <UInput v-model="nuovo.percorsoiniziale" placeholder="Dettaglio URL" class="w-full" />
                </UFormField>
                <UFormField label="Dominio">
                    <USelect required v-model="nuovo.scheme" :items="['http', 'https']" placeholder="Dominio"
                        class="w-full" />
                </UFormField>
                <UFormField label="Tipo impianto">
                    <UInput v-model="nuovo.tipoimpianto" placeholder="Tipo impianto" class="w-full" />
                </UFormField>
                <UFormField label="Commessa">
                    <UInput v-model="nuovo.commessa" placeholder="Commessa" class="w-full" />
                </UFormField>
                <UFormField label="Cliente">
                    <UInput v-model="nuovo.cliente" placeholder="Cliente" class="w-full" />
                </UFormField>
                <UFormField label="Stato">
                    <USelect v-model="nuovo.stato" :items="['DA AVVIARE', 'ATTIVO', 'EXPIRED']"
                        placeholder="Stato" class="w-full" />
                </UFormField>
                <UFormField label="Scadenza impianto">
                    <UPopover>
                        <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                            {{ modelValue ? df.format(modelValue.toDate()) : 'Scadenza impianto' }}
                        </UButton>

                        <template #content>
                            <UCalendar v-model="modelValue" class="p-2" />
                        </template>
                    </UPopover>
                </UFormField>

                <UButton type="submit" label="Crea impianto" color="success" variant="subtle" size="xl"
                    class="justify-center font-semibold lg:col-span-2 lg:mt-5 lg:max-w-40 lg:justify-self-center"
                    trailing-icon="ion:checkmark-circle-outline" />
            </form>
        </UContainer>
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
    scheme: 'http',
    tipoimpianto: '',
    commessa: '',
    cliente: '',
    stato: '',
    scadenzaimpianto: '', // Associa qui la data selezionata
    idmobilerouter: '' // nuovo campo da popolare
})

interface router {
    maclaninterna: string
    sito: string
    seriale: string
    maclanesterna: string
}

const availableRouters = ref(<router[]>[])

// Associa la data selezionata a nuovo.scadenzaimpianto
watch(modelValue, (newDate) => {
    const jsDate = newDate.toDate()
    nuovo.scadenzaimpianto = jsDate.toISOString().split('T')[0] // YYYY-MM-DD
})


onMounted(async () => {
    try {
        const { data, error } = await useFetch<{ routers: router[] }>('/api/remotegate/mobilerouter/nuovo')
        console.log("data:", data.value?.routers)
        if (!error.value && data.value?.routers) {
            availableRouters.value = data.value.routers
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