<!-- pages/mobilerouter/dispositivi/[maclaninterna].vue -->
<template>
    <div class="contenitore_main">
        <NuxtLink to="/mobilerouter/dispositivi" class="backLink">
            <Icon name="ion:arrow-back" />
            Torna alla lista dispositivi
        </NuxtLink>
        <UContainer class="contenitore_main">
            <div class="flex flex-row justify-between">
                <h1 class="title">Modifica Dispositivo</h1>
            </div>
            <div v-if="pending">Caricamento...</div>
            <div v-else>

                <LazyConfirModal :title="modalTitle" :open="openModal" @close="handleModalClose" :options="[
                    { label: 'No', value: false, color: 'error' }, { label: 'Sì', value: true, color: 'success' }
                ]" />

                <form @submit.prevent="salvaModifiche"
                    class="flex flex-col gap-y-3 justify-center lg:grid lg:grid-cols-2 lg:gap-x-5">
                    <UFormField label="LAN MAC">
                        <UInput type="text" v-model="form.maclaninterna" disabled class="w-full" />
                    </UFormField>
                    <UFormField required label="Seriale">
                        <UInput required type="text" v-model="form.seriale" class="w-full" />
                    </UFormField>
                    <UFormField required label="Modello">
                        <UInputMenu required type="text" v-model="form.modello" :items="modelli" class="w-full"
                            create-item @create="createModello" :ui="{ leading: 'p-0', base: 'pl-8' }">
                            <template #leading>
                                <UButton v-if="form.modello" variant="ghost" @click="form.modello = ''"
                                    icon="lucide:x" />
                            </template>
                        </UInputMenu>
                    </UFormField>
                    <UFormField label="Stato">
                        <UTooltip
                            :text="newRouter && newRouter === true ? 'Lo stato verrà cambiato in *In Magazzino* automaticamente' : ''">
                            <USelect v-model="form.stato" :items="stati" class="w-full" />
                        </UTooltip>
                    </UFormField>
                    <UFormField required label="Sito assegnato">
                        <UInputMenu required v-model="form.sito" create-item :items="siti" class="w-full"
                            @create="createSito" :ui="{ leading: 'p-0', base: 'pl-8' }">
                            <template #leading>
                                <UButton v-if="form.sito" variant="ghost" @click="form.sito = ''" icon="lucide:x" />
                            </template>
                        </UInputMenu>
                    </UFormField>
                    <!-- <UFormField label="Mac lan esterna">
                        <UInput type="text" v-model="form.maclanesterna" disabled class="w-full" />
                    </UFormField>
                    <UFormField label="Mac wireless lan">
                        <UInput type="text" v-model="form.macwirelesslan" disabled class="w-full" />
                    </UFormField>
                    <UFormField label="IMEI modem">
                        <UInput type="text" v-model="form.imeimodem" disabled class="w-full" />
                    </UFormField>
                    <UFormField label="Numero sim">
                        <UInput type="text" v-model="form.numerosim" disabled class="w-full" />
                    </UFormField> -->
                    <!-- <UFormField label="Data spedizione"> -->
                    <!-- <UPopover>
                            <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                                {{ modelValue ? df.format(new Date(modelValue)) : 'Imposta scadenza' }}
                            </UButton>

                            <template #content>
                                <UCalendar v-model="modelValue" class="p-2" />
                            </template>
</UPopover> -->
                    <!-- </UFormField> -->
                    <!-- <UFormField label="DDT spedizione">
                        <UInput type="text" v-model="form.ddtspedizione" class="w-full" />
                    </UFormField>
                    <UFormField label="Range DHCP">
                        <UInput type="text" v-model="form.range_dhcp" class="w-full" />
                    </UFormField>
                    <UFormField label="DNS Dinamico">
                        <UInput type="text" v-model="form.url_dyndns" class="w-full" />
                    </UFormField> -->
                    <div class="flex flex-row gap-x-5">
                        <UFormField label="Client VPN" class="inline-flex gap-x-3 items-center">
                            <UCheckbox v-model="form.client_vpn" class="w-full" />
                        </UFormField>
                        <UFormField label="Server VPN" class="inline-flex gap-x-3 items-center">
                            <UCheckbox v-model="form.server_vpn" class="w-full" />
                        </UFormField>
                    </div>
                    <!-- <UFormField label="Password Root">
                        <UInput v-model="form.root_password" placeholder="Password" size="lg"
                            :type="showPassword ? 'text' : 'password'" class="w-full" :ui="{ trailing: 'pe-1' }">
                            <template #trailing>
                                <UButton ref="showPasswordBtn" color="neutral" variant="link" size="sm"
                                    :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                    :aria-label="showPassword ? 'Hide password' : 'Show password'"
                                    :aria-pressed="showPassword" aria-controls="password"
                                    @click="showPassword = !showPassword" />
                            </template>
                        </UInput>
                    </UFormField> -->
                    <UFormField label="Note" class="col-span-2">
                        <UTextarea :rows="5" autoresize v-model="form.note" class="w-full" />
                    </UFormField>
                    <!-- <USelect required v-model="form." :items="['DA AVVIARE', 'ATTIVO', 'EXPIRED']" placeholder="Stato" /> -->
                    <UButton type="submit" label="Salva modifiche" color="success" variant="solid" size="xl"
                        class="btn submit" icon="ion:checkmark-circle-outline" />
                </form>
            </div>
        </UContainer>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { DateFormatter } from '@internationalized/date'
import bcrypt from 'bcryptjs'

const route = useRoute()
const router = useRouter()
const mac = route.params.maclaninterna as string
const showPassword = ref(false)
const newRouter = ref(false)

const modelli = ref(<string[]>[])
const stati = ref(<string[]>[])
const siti = ref(<string[]>[])

const pending = ref(true)
const dispositivo = ref<any>(null)

const form = reactive({
    maclaninterna: '',
    maclanesterna: '',
    imeimodem: '',
    numerosim: '',
    dataspedizione: '',
    ddtspedizione: '',
    stato: '',
    seriale: '',
    macwirelesslan: '',
    indirizzolan: '',
    range_dhcp: '',
    url_dyndns: '',
    client_vpn: false,
    server_vpn: false,
    root_password: '',
    note: '',
    sito: '',
    modello: ''
})

function createSito(item: string) {
    siti.value.push(item)
    form.sito = item
}
function createModello(item: string) {
    modelli.value.push(item)
    form.modello = item
}
const toast = useToast()
onMounted(async () => {
    pending.value = true
    try {
        await fetchDispositivo()
        await fetchAutocomplete()
    } catch (e) {
        console.error('Errore nel caricamento:', e)
    } finally {
        pending.value = false
        if (form.stato === 'DaConfigurare' && form.seriale === 'dainserire') {
            newRouter.value = true
            form.seriale = ''
        }
    }
})


async function fetchDispositivo() {
    const data = await $fetch(`/api/mobilerouter/dispositivi/${mac}`)
    dispositivo.value = data

    Object.assign(form, {
        maclaninterna: data.maclaninterna,
        maclanesterna: data.maclanesterna,
        imeimodem: data.imeimodem,
        numerosim: data.numerosim,
        dataspedizione: data.dataspedizione,
        ddtspedizione: data.ddtspedizione,
        stato: data.stato,
        seriale: data.seriale,
        macwirelesslan: data.macwirelesslan,
        indirizzolan: data.indirizzolan,
        range_dhcp: data.range_dhcp,
        url_dyndns: data.url_dyndns,
        client_vpn: data.client_vpn,
        server_vpn: data.server_vpn,
        root_password: '',
        note: data.note,
        sito: data.sito,
        modello: data.modello
    })

    modelValue.value = data.dataspedizione
}

async function fetchAutocomplete() {
    try {
        const data = await $fetch<{ stato: string[], sito: string[], modello: string[] }>('/api/mobilerouter/dispositivi/autocomplete')
        // console.log("data:", data)
        modelli.value = data.modello || []
        stati.value = data.stato || []
        siti.value = data.sito || []
    } catch (e) {
        console.error('Errore fetch autocomplete', e)
    }
}

const df = new DateFormatter('it-IT', {
    dateStyle: 'medium'
})
// Inizializza la data con quella del dispositivo.dataspedizione
const modelValue = shallowRef(dispositivo.value?.dataspedizione)

// Associa la data selezionata a nuovo.scadenzaimpianto
watch(modelValue, (newDate) => {
    form.dataspedizione = newDate ? newDate.toString() : ''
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
    const confermato = await chiediConferma(`Confermi le modifiche apportate a ${dispositivo.value?.maclaninterna}?`)
    if (confermato) {
        if (form.root_password != null) {
            showPassword.value = false
            form.root_password = bcrypt.hashSync(form.root_password, 10)
        }
        if (newRouter.value === true) form.stato = "In Magazzino"
        try {
            await $fetch(`/api/mobilerouter/dispositivi/${mac}`, {
                method: 'PUT' as any,
                body: form
            })
            router.push('/mobilerouter/dispositivi')
        } catch (e) {
            console.error('Errore salvataggio:', e)
        }
        finally {
            form.root_password = ''
        }
    }
}
</script>
