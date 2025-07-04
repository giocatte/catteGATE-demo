<template>
    <div class="contenitore_main">
        <div class="flex flex-row justify-between">
            <NuxtLink to="/impianti" class="backLink">
                <Icon name="ion:arrow-back" />
                Torna alla lista impianti
            </NuxtLink>
            <UButton v-if="impianto" icon="ion:ios-trash-outline" label="Elimina Impianto" color="error" variant="solid"
                class="font-semibold shadow-2xl hover:shadow-xs dark:text-default"
                @click="eliminaImpianto(impianto?.nome, impianto?.url)" />
        </div>
        <h1 class="title">Modifica Impianto <span class="font-normal italic" v-if="impianto?.nome">{{
            impianto.nome }}
            </span></h1>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <UContainer>

                <ConfirModal :title="modalTitle" :open="openModal" @close="handleModalClose" :options="[
                    { label: 'No', value: false, color: 'error' }, { label: 'Sì', value: true, color: 'success' }
                ]" />

                <form v-if="impianto" @submit.prevent="salvaModifiche"
                    class="flex flex-col gap-y-3 justify-center lg:grid lg:grid-cols-2 lg:gap-x-5">
                    <UFormField required label="Nome impianto">
                        <UInput required v-model="form.nome" placeholder="Nome impianto" class="w-full" />
                    </UFormField>
                    <UFormField label="URL impianto">
                        <UInput disabled v-model="form.url" placeholder="URL impianto"
                            class="w-full cursor-not-allowed text-[transparent]">
                            <template #leading>
                                <p v-if="form.url" class="text-default">{{ form.url }}.remotegate.it</p>
                            </template>
                        </UInput>
                    </UFormField>
                    <UFormField label="Dettaglio URL">
                        <UInput v-model="form.percorsoiniziale" placeholder="Dettaglio URL" class="w-full" />
                    </UFormField>
                    <UFormField label="Dominio">
                        <USelect v-model="form.scheme" :items="['http', 'https']" placeholder="Dominio"
                            class="w-full" />
                    </UFormField>
                    <UFormField label="Tipo impianto">
                        <UInputMenu v-model="form.tipoimpianto" create-item :items="tipoItems" class="w-full"
                            @create="createTipo" :ui="{ leading: 'p-0', base: 'pl-8' }">
                            <template #leading>
                                <UButton v-if="form.tipoimpianto" variant="ghost" icon="lucide:x"
                                    @click="form.tipoimpianto = ''" />
                            </template>
                        </UInputMenu>
                    </UFormField>
                    <UFormField label="Commessa">
                        <UInputMenu v-model="form.commessa" create-item :items="commessaItems" class="w-full"
                            @create="createCommessa" :ui="{ leading: 'p-0', base: 'pl-8' }">
                            <template #leading>
                                <UButton v-if="form.commessa" variant="ghost" icon="lucide:x"
                                    @click="form.commessa = ''" />
                            </template>
                        </UInputMenu>
                    </UFormField>
                    <UFormField label="Cliente">
                        <UInputMenu v-model="form.cliente" create-item :items="clienteItems" class="w-full"
                            @create="createCliente" :ui="{ leading: 'p-0', base: 'pl-8' }">
                            <template #leading>
                                <UButton v-if="form.cliente" variant="ghost" icon="lucide:x"
                                    @click="form.cliente = ''" />
                            </template>
                        </UInputMenu>
                    </UFormField>
                    <UFormField label="Stato">
                        <UInputMenu v-model="form.stato" create-item :items="statoItems" class="w-full"
                            @create="createStato" :ui="{ leading: 'p-0', base: 'pl-8' }">
                            <template #leading>
                                <UButton v-if="form.stato" variant="ghost" icon="lucide:x" @click="form.stato = ''" />
                            </template>
                        </UInputMenu>
                    </UFormField>

                    <UFormField label="Imposta scadenza">
                        <div class="flex flex-row items-center gap-x-5">
                            <UPopover>
                                <UButton label="Imposta scadenza" color="neutral" variant="subtle"
                                    icon="i-lucide-calendar" />
                                <template #content>
                                    <UCalendar v-model="modelValue" class="p-2" />
                                </template>
                            </UPopover>
                            <p class="text-sm xl:text-base">Attuale scadenza impianto: {{ new
                                DateFormatter('it-IT').format(new
                                    Date(form.scadenzaimpianto))
                            }}</p>
                        </div>
                    </UFormField>

                    <UButton type="submit" label="Salva impianto" color="success" variant="solid" size="xl"
                        class="btn submit" icon="ion:checkmark-circle-outline" />
                </form>
            </UContainer>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { reactive } from 'vue'
import { DateFormatter } from '@internationalized/date'
import ConfirModal from '~/components/ConfirModal.vue'

const df = new DateFormatter('it-IT', { dateStyle: 'medium' })

const modelValue = shallowRef() //shallowRef(now(getLocalTimeZone()))  // Inizializza la data con quella odierna

// Associa la data selezionata a nuovo.scadenzaimpianto
watch(modelValue, (newDate) => {
    const jsDate = newDate.toDate()
    jsDate.setHours(jsDate.getHours() + 2) // Add 2 hours
    form.scadenzaimpianto = jsDate.toISOString().split('T')[0] // YYYY-MM-DD
})

const route = useRoute()
const router = useRouter()
const url = route.params.url as string
const toast = useToast()

const statoItems = ref<string[]>([])
const tipoItems = ref<string[]>([])
const clienteItems = ref<string[]>([])
const commessaItems = ref<string[]>([])
function createStato(item: string) {
    statoItems.value.push(item)
    form.stato = item
}
function createTipo(item: string) {
    tipoItems.value.push(item)
    form.tipoimpianto = item
}
function createCliente(item: string) {
    clienteItems.value.push(item)
    form.cliente = item
}
function createCommessa(item: string) {
    commessaItems.value.push(item)
    form.commessa = item
}


const impianto = ref<any>(null)
const pending = ref(true)
const error = ref<any>(null)

const fetchImpianto = async () => {
    try {
        pending.value = true
        impianto.value = await $fetch(`/api/remotegate/impianti/${url}`)
        error.value = null

        // Popola il form con i dati aggiornati
        Object.assign(form, {
            nome: impianto.value?.nome || '',
            url: impianto.value?.url || '',
            idmobilerouter: impianto.value?.idmobilerouter || '',
            loginuser: impianto.value?.loginuser || '',
            percorsoiniziale: impianto.value?.percorsoiniziale || '',
            scheme: impianto.value?.scheme || 'http',
            tipoimpianto: impianto.value?.tipoimpianto || '',
            commessa: impianto.value?.commessa || '',
            cliente: impianto.value?.cliente || '',
            stato: impianto.value?.stato || '',
            scadenzaimpianto: impianto.value?.scadenzaimpianto || ''
        })

        if (impianto.value?.scadenzaimpianto?.length) {
            const jsDate = new Date(impianto.value.scadenzaimpianto)
            jsDate.setHours(jsDate.getHours() + 2)
            form.scadenzaimpianto = jsDate.toISOString().split('T')[0]
        }

    } catch (e) {
        error.value = e
    } finally {
        pending.value = false
    }
}

onMounted(() => {
    fetchImpianto()
    getAutocompleteFields()
})



const form = reactive({
    nome: impianto.value?.nome || '',
    url: impianto.value?.url || '',
    idmobilerouter: impianto.value?.idmobilerouter || '',
    loginuser: impianto.value?.loginuser || '',
    percorsoiniziale: impianto.value?.percorsoiniziale || '',
    scheme: impianto.value?.scheme || 'http',
    tipoimpianto: impianto.value?.tipoimpianto || '',
    commessa: impianto.value?.commessa || '',
    cliente: impianto.value?.cliente || '',
    stato: impianto.value?.stato || '',
    scadenzaimpianto: impianto.value?.scadenzaimpianto || ''
})
if (impianto.value?.scadenzaimpianto?.length) {
    const jsDate = new Date(impianto.value.scadenzaimpianto)
    jsDate.setHours(jsDate.getHours() + 2) // Add 2 hours
    form.scadenzaimpianto = jsDate.toISOString().split('T')[0] // YYYY-MM-DD
}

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

const openModal = ref(false)
const modalTitle = ref('')
let onCloseModal: (result: boolean) => void

function handleModalClose(val: boolean) {
    openModal.value = false
    onCloseModal?.(val)
}

function chiediConferma(title: string): Promise<boolean> {
    return new Promise((resolve) => {
        modalTitle.value = title
        openModal.value = true
        onCloseModal = resolve
    })
}


async function salvaModifiche() {
    const confermato = await chiediConferma(`Confermi le modifiche apportate a ${impianto.value?.nome}?`)
    if (confermato) {
        const { error } = await useFetch(`/api/remotegate/impianti/${url}`, {
            method: 'PUT' as any,
            body: form
        })

        if (error.value) {
            toast.add({
                title: 'Errore salvataggio',
                description: `Impianto "${url}" non modificato, errore: ${error.value.message ?? 'errore sconosciuto, riprovare.'}`,
                color: 'error',
                icon: 'ion:warning-outline'
            });
        } else {
            router.push('/impianti')
            toast.add({
                title: 'Modifiche salvate',
                description: `Impianto "${url}" modificato con successo.`,
                color: 'success',
                icon: 'ion:checkmark-circle-outline'
            });
            router.push('/impianti')
        }
    }
}

async function eliminaImpianto(nome: string, url: string) {
    const confermaElimina = await chiediConferma(`Sei sicuro di voler eliminare ${nome}?`)
    if (confermaElimina) {
        try {
            const res = await $fetch(`/api/remotegate/impianti/${url}`, {
                method: 'DELETE'
            } as any);

            if (res?.success) {
                // console.log(`Impianto "${nome}" eliminato logicamente.`);
                await navigateTo('/impianti');
                toast.add({
                    title: 'Impianto eliminato',
                    description: `Impianto "${nome}" eliminato con successo.`,
                    color: 'success',
                    icon: 'ion:checkmark-circle-outline'
                });
            } else {
                toast.add({
                    title: 'Errore',
                    description: `Impossibile eliminare l'impianto "${nome}".`,
                    color: 'error',
                    icon: 'ion:warning-outline'
                });
            }
        } catch (error: any) {
            console.error(`Errore durante l'eliminazione dell'impianto "${nome}":`, error);
            toast.add({
                title: 'Errore',
                description: `Errore durante l'eliminazione: ${error?.data?.message || error.message}`,
                color: 'error',
                icon: 'ion:warning-outline'
            });
        }
    }
}
</script>