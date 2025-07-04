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

                <ConfirModal :title="modalTitle" :open="openModal" @close="handleModalClose" :options="[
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
                        <USelect required type="text" v-model="form.modello" :items="modelli" class="w-full" />
                    </UFormField>
                    <UFormField label="Stato">
                        <USelect v-model="form.stato" :items="stati" class="w-full" />
                    </UFormField>
                    <UFormField required label="Sito assegnato">
                        <USelect required v-model="form.sito" :items="siti" class="w-full" />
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
// definePageMeta({
//     middleware: 'mobilerouter-auth'
// })

import { useRoute, useRouter } from 'vue-router'
import { DateFormatter, getLocalTimeZone, now } from '@internationalized/date'
import bcrypt from 'bcryptjs'
import ConfirModal from '~/components/ConfirModal.vue'

const route = useRoute()
const router = useRouter()
const mac = route.params.maclaninterna as string
const showPassword = ref(false)

const modelli = ref(<string[]>[])
const stati = ref(<string[]>[])
const siti = ref(<string[]>[])

const { data: dispositivo, pending, error } = await useAsyncData(() =>
    $fetch<{
        maclaninterna: string
        maclanesterna: string
        imeimodem: string
        numerosim: string
        dataspedizione: string
        ddtspedizione: string
        stato: string
        seriale: string
        macwirelesslan: string
        indirizzolan: string
        range_dhcp: string
        url_dyndns: string
        client_vpn: boolean
        server_vpn: boolean
        root_password: string
        note: string
        sito: string
        modello: string
    }>(`/api/mobilerouter/dispositivi/${mac}`)
)

const form = reactive({
    maclaninterna: dispositivo.value?.maclaninterna || '',
    maclanesterna: dispositivo.value?.maclanesterna || '',
    imeimodem: dispositivo.value?.imeimodem || '',
    numerosim: dispositivo.value?.numerosim || '',
    dataspedizione: dispositivo.value?.dataspedizione || '',
    ddtspedizione: dispositivo.value?.ddtspedizione || '',
    stato: dispositivo.value?.stato || '',
    seriale: dispositivo.value?.seriale || '',
    macwirelesslan: dispositivo.value?.macwirelesslan || '',
    indirizzolan: dispositivo.value?.indirizzolan || '',
    range_dhcp: dispositivo.value?.range_dhcp || '',
    url_dyndns: dispositivo.value?.url_dyndns || '',
    client_vpn: dispositivo.value?.client_vpn || false,
    server_vpn: dispositivo.value?.server_vpn || false,
    root_password: '',
    note: dispositivo.value?.note || '',
    sito: dispositivo.value?.sito || '',
    modello: dispositivo.value?.modello || ''
})

const data = await $fetch<{ stato: string[], sito: string[], modello: string[] }>('/api/mobilerouter/dispositivi/autocomplete')
// console.log("data:", data)
modelli.value = data.modello || []
stati.value = data.stato || []
siti.value = data.sito || []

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
