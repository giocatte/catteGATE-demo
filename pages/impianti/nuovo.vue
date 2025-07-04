<template>
    <div class="contenitore_main">
        <div class="flex flex-col w-fit">
            <NuxtLink to="/impianti" class="backLink">
                <Icon name="ion:arrow-back" />Torna alla lista impianti
            </NuxtLink>
            <h1 class="title">Inserisci nuovo impianto</h1>
        </div>
        <UContainer>
            <form @submit.prevent="inserisciNuovoImpianto"
                class="flex flex-col gap-y-3 justify-center lg:grid lg:grid-cols-2 lg:gap-x-5">
                <UFormField required label="Router:">
                    <USelectMenu :items="availableRouters" v-model="nuovo.idmobilerouter"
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
                    </USelectMenu>
                </UFormField>
                <UFormField required label="Nome impianto">
                    <UInput required v-model="nuovo.nome" placeholder="Nome impianto" class="w-full" />
                </UFormField>
                <UFormField required label="URL impianto">
                    <div class="flex flex-row">
                        <UInput required v-model="nuovo.url" placeholder="URL impianto" class="w-full justify-end">
                            <template #leading>
                                <p v-if="nuovo.url">{{ nuovo.url }}.remotegate.it</p>
                            </template>
                        </UInput>
                    </div>
                </UFormField>
                <UFormField label="Dettaglio URL">
                    <UInput v-model="nuovo.percorsoiniziale" placeholder="Dettaglio URL" class="w-full" />
                </UFormField>
                <UFormField label="Dominio">
                    <USelect required v-model="nuovo.scheme" :items="['http', 'https']" placeholder="Dominio"
                        class="w-full" />
                </UFormField>
                <UFormField label="Tipo impianto">
                    <UInputMenu v-model="nuovo.tipoimpianto" create-item :items="tipoItems" @create="createTipo"
                        class="w-full" :ui="{ leading: 'p-0', base: 'pl-8' }">
                        <template #leading>
                            <UButton v-if="nuovo.tipoimpianto" variant="ghost" icon="lucide:x"
                                @click="nuovo.tipoimpianto = ''" />
                        </template>
                    </UInputMenu>
                </UFormField>
                <UFormField label="Commessa">
                    <!-- <UInputMenu v-model="nuovo.commessa" create-item :items="commessaItems" class="w-full"
                        @create="createCommessa" /> -->
                    <UInput v-model="nuovo.commessa" class="w-full" />
                </UFormField>
                <UFormField label="Cliente">
                    <UInputMenu v-model="nuovo.cliente" create-item :items="clienteItems" class="w-full"
                        @create="createCliente" :ui="{ leading: 'p-0', base: 'pl-8' }">
                        <template #leading>
                            <UButton v-if="nuovo.cliente" variant="ghost" icon="lucide:x" @click="nuovo.cliente = ''" />
                        </template>
                    </UInputMenu>
                </UFormField>
                <UFormField label="Stato">
                    <UInputMenu v-model="nuovo.stato" create-item :items="statoItems" class="w-full"
                        @create="createStato" :ui="{ leading: 'p-0', base: 'pl-8' }">
                        <template #leading>
                            <UButton v-if="nuovo.stato" variant="ghost" icon="lucide:x" @click="nuovo.stato = ''" />
                        </template>
                    </UInputMenu>
                </UFormField>

                <UFormField label="Imposta scadenza">
                    <UPopover>
                        <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                            {{ modelValue ? df.format(modelValue.toDate()) : 'Imposta scadenza' }}
                        </UButton>

                        <template #content>
                            <UCalendar v-model="modelValue" class="p-2" />
                        </template>
                    </UPopover>
                </UFormField>

                <UButton type="submit" label="Crea impianto" color="success" variant="solid" size="xl"
                    class="btn submit" icon="ion:checkmark-circle-outline" />
            </form>
        </UContainer>
    </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, watch, ref } from 'vue'
import { useRouter } from 'vue-router'
import { DateFormatter } from '@internationalized/date'

const df = new DateFormatter('it-IT', { dateStyle: 'medium' })

const modelValue = shallowRef() //shallowRef(now(getLocalTimeZone()))  // Inizializza la data con quella odierna

// Associa la data selezionata a nuovo.scadenzaimpianto
watch(modelValue, (newDate) => {
    const jsDate = newDate.toDate()
    jsDate.setHours(jsDate.getHours() + 2) // Add 2 hours
    nuovo.scadenzaimpianto = jsDate.toISOString().split('T')[0] // YYYY-MM-DD
})

const router = useRouter()
const toast = useToast()

const user = useUserStore()

const statoItems = ref<string[]>([])
const tipoItems = ref<string[]>([])
const clienteItems = ref<string[]>([])
const commessaItems = ref<string[]>([])
function createStato(item: string) {
    statoItems.value.push(item)
    nuovo.stato = item
}
function createTipo(item: string) {
    tipoItems.value.push(item)
    nuovo.tipoimpianto = item
}
function createCliente(item: string) {
    clienteItems.value.push(item)
    nuovo.cliente = item
}
function createCommessa(item: string) {
    commessaItems.value.push(item)
    nuovo.commessa = item
}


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
    idmobilerouter: '', // nuovo campo da popolare
    username: ''
})

interface router {
    maclaninterna: string
    sito: string
    seriale: string
    maclanesterna: string
}

const availableRouters = ref(<router[]>[])

onMounted(() => {
    console.log("onMounted nuovo impianto")
    getMobileRouter()
    getAutocompleteFields()
})

const getMobileRouter = (async () => {
    try {
        const { data, error } = await useFetch<{ routers: router[] }>('/api/remotegate/mobilerouter/nuovo')
        console.log("data:", data.value)
        console.log("error:", error.value)
        if (!error.value && data.value?.routers) {
            availableRouters.value = data.value.routers
        } else {
            console.warn('Errore recupero MAC:', error.value)
            toast.add({
                title: 'Attenzione',
                description: `Recupero MAC fallito, ricaricare la pagina: ${error.value?.message || error.value}`,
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
const getAutocompleteFields = (async () => {
    try {
        const data = await $fetch('/api/remotegate/impianti/autocomplete');
        if (data) {
            statoItems.value = data.stato || [],
                tipoItems.value = data.tipoimpianto || [],
                commessaItems.value = data.commessa || [],
                clienteItems.value = data.cliente || []
        }

    } catch (error) {
        console.error('Error fetching autocomplete data:', error);
    }
})

async function inserisciNuovoImpianto() {
    nuovo.username = user.username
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