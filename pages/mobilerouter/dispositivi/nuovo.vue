<template>
    <div class="contenitore_main">
        <div class="flex flex-col w-fit">
            <NuxtLink to="/mobilerouter/dispositivi" class="backLink">
                <Icon name="ion:arrow-back" />
                <p class="w-fit text-sm">Torna alla lista dispositivi</p>
            </NuxtLink>
            <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Inserisci nuovo dispositivo</h1>
        </div>

        <UAlert v-if="!macDisponibile && !loading" title="Nessun MAC disponibile"
            description="Non è stato trovato alcun MAC disponibile per l'inserimento. Verifica la tabella mobilerouterpronti."
            color="error" variant="solid" icon="i-heroicons-exclamation-triangle" class="max-w-xl my-5" />

        <form v-if="macDisponibile" @submit.prevent="inserisciNuovoDispositivo"
            class="flex flex-col gap-y-3 justify-center">
            <UInput v-model="nuovo.mac" placeholder="MAC Address" readonly />
            <UInput v-model="nuovo.seriale" placeholder="Seriale" />
            <USelect v-if="sitiDisponibili" v-model="nuovo.sito" :items="sitiDisponibili" placeholder="Sito" />
            <USelect v-if="modelliDisponibili" v-model="nuovo.modello" :items="modelliDisponibili"
                placeholder="Modello" />
            <UInput v-model="nuovo.note" placeholder="Note" />
            <USelect v-if="statiDisponibili" v-model="nuovo.stato" :items="statiDisponibili" placeholder="Stato" />
            <USelect v-model="nuovo.attivo"
                :items="[{ label: 'Attivo', value: true }, { label: 'Non attivo', value: false }]"
                placeholder="Stato" />

            <UButton type="submit" label="Crea dispositivo" color="success" variant="subtle" size="xl"
                class="justify-center font-semibold" trailing-icon="ion:checkmark-circle-outline"
                :loading="salvataggio" />
        </form>
    </div>
</template>

<script setup lang="ts">
// definePageMeta({
//     middleware: 'mobilerouter-auth'
// })
const statiDisponibili = ref<string[]>([])
const modelliDisponibili = ref<string[]>([])
const sitiDisponibili = ref<string[]>([])

const router = useRouter()
const toast = useToast()

const nuovo = reactive({
    mac: '',
    seriale: '',
    modello: '',
    note: '',
    stato: '',
    sito: '',
    attivo: true,
})

const macDisponibile = ref(false)
const salvataggio = ref(false)
const loading = ref(true)


// onMounted(async () => {
//     loading.value = true
//     try {
//         const { data } = await useFetch<{
//             macDisponibile: string | null
//             modelli: string[]
//             stati: string[]
//             siti: string[]
//         }>('/api/mobilerouter/dispositivi/nuovo')
//         if (data.value) {
//             nuovo.mac = data.value.macDisponibile ?? ''
//             macDisponibile.value = !!data.value.macDisponibile
//             modelliDisponibili.value = data.value.modelli
//             sitiDisponibili.value = data.value.siti
//             statiDisponibili.value = data.value.stati
//         }
//     } catch (e) {
//         console.error('Errore caricamento nuovo dispositivo:', e)
//     } finally {
//         loading.value = false
//     }
// })

// async function inserisciNuovoDispositivo() {
//     salvataggio.value = true
//     try {
//         await $fetch('/api/mobilerouter/dispositivi/nuovo', {
//             method: 'POST' as any,
//             body: nuovo
//         })
//         toast.add({ title: 'Dispositivo creato con successo', color: 'success' })
//         router.push('/mobilerouter/dispositivi')
//     } catch (e: any) {
//         toast.add({ title: 'Errore creazione dispositivo', description: e?.data?.message || 'Errore generico', color: 'error' })
//     } finally {
//         salvataggio.value = false
//     }
// }


onMounted(async () => {
    try {
        const { data, error } = await useFetch<{
            mac?: string,
            seriale?: string,
            stati?: { enumlabel: string }[],
            modelli?: { modello: string }[],
            siti?: string[]
        }>('/api/remotegate/mobilerouter/nuovoMR', { method: 'POST' })

        if (error.value || !data.value?.mac) {
            console.warn('MAC non disponibile:', error.value)
            macDisponibile.value = false
        } else {
            nuovo.mac = data.value.mac
            nuovo.seriale = data.value.seriale ?? ''
            data.value.stati?.forEach(stato => {
                statiDisponibili.value.push(stato.enumlabel)
            })
            data.value.modelli?.forEach(modello => {
                if (modello.modello !== '') modelliDisponibili.value.push(modello.modello)
            })
            data.value.siti?.forEach(sito => {
                sitiDisponibili.value.push(sito)
            })
            macDisponibile.value = true
            console.log("Dati ricevuti:", data.value)
        }
    } catch (e) {
        macDisponibile.value = false
    } finally {
        loading.value = false
    }
})

async function inserisciNuovoDispositivo() {
    salvataggio.value = true
    const { data, error } = await useFetch('/api/mobilerouter/dispositivi', {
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
            description: 'Dispositivo inserito con successo!',
            color: 'success',
            icon: 'ion:checkmark-circle-outline'
        })
        router.push('/mobilerouter/dispositivi')
    }

    salvataggio.value = false
}
</script>
