<template>
    <div class="contenitore_main">
        <NuxtLink to="/impianti" class="text-lg text-gray-200 hover:text-gray-400 flex items-center">
            <Icon name="ion:arrow-back" />
            Torna alla lista impianti
        </NuxtLink>
        <div class="flex flex-row justify-between">
            <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Modifica Impianto</h1>
            <UButton v-if="impianto" icon="ion:ios-trash-outline" label="Elimina Impianto" color="error"
                variant="outline" class="p-2" @click="eliminaImpianto(impianto?.nome, impianto?.url)" />
        </div>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <form @submit.prevent="salvaModifiche" class="flex flex-col gap-y-3 justify-center">
                <UInput required v-model="form.nome" placeholder="Nome impianto" autofocus color="neutral" />
                <UInput required v-model="form.url" placeholder="URL impianto" disabled />
                <UInput required v-model="form.idmobilerouter" placeholder="MAC MobileRouter" />
                <UInput required v-model="form.loginuser" placeholder="Login user" />
                <UInput required v-model="form.percorsoiniziale" placeholder="Percorso iniziale" />
                <USelect required v-model="form.scheme" :items="['http', 'https']" placeholder="Schema" />
                <UInput required v-model="form.tipoimpianto" placeholder="Tipo impianto" />
                <UInput required v-model="form.commessa" placeholder="Commessa" />
                <UInput required v-model="form.cliente" placeholder="Cliente" />
                <USelect required v-model="form.stato" :items="['DA AVVIARE', 'ATTIVO', 'EXPIRED']"
                    placeholder="Stato" />
                <UPopover>
                    <UButton color="neutral" variant="subtle" icon="i-lucide-calendar">
                        {{ modelValue ? df.format(modelValue.toDate()) : 'Scadenza impianto' }}
                    </UButton>

                    <template #content>
                        <UCalendar v-model="modelValue" class="p-2" />
                    </template>
                </UPopover>
                <!-- Campo idmobilerouter (opzionale: nascosto o visibile per debug) -->
                <input v-model="form.idmobilerouter" type="text" class="input" readonly hidden />

                <UButton type="submit" label="Salva modifiche" color="success" variant="subtle" size="xl"
                    class="justify-center font-semibold" trailing-icon="ion:checkmark-circle-outline" />
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { reactive } from 'vue'
import { DateFormatter, getLocalTimeZone, now } from '@internationalized/date'

const df = new DateFormatter('it-IT', {
    dateStyle: 'medium'
})
// Inizializza la data con quella odierna
const modelValue = shallowRef(now(getLocalTimeZone()))

// Associa la data selezionata a nuovo.scadenzaimpianto
watch(modelValue, (newDate) => {
    form.scadenzaimpianto = newDate.toString()
})


const route = useRoute()
const router = useRouter()
const url = route.params.url as string
const toast = useToast()

const { data: impianto, pending, error } = await useAsyncData(() =>
    $fetch<{
        url: string
        nome: string
        idmobilerouter: string
        loginuser: string
        percorsoiniziale: string
        scheme: string
        scadenzaimpianto: string
        tipoimpianto: string
        commessa: string
        cliente: string
        stato: string
    }>(`/api/remotegate/impianti/${url}`)
)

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

async function salvaModifiche() {
    const { error } = await useAsyncData(() =>
        useFetch(`/api/remotegate/impianti/${url}`, {
            method: 'PUT' as any,
            body: form
        })
    )

    if (error.value) {
        alert('Errore salvataggio: ' + error.value.message)
    } else {
        alert('Modifica salvata con successo!')
        router.push('/impianti')
    }
}

async function eliminaImpianto(nome: string, url: string) {
    if (confirm(`Sei sicuro di voler eliminare ${nome}?`)) {
        try {
            const res = await $fetch(`/api/remotegate/impianti/${url}`, {
                method: 'DELETE'
            } as any); // workaround per evitare errore TS su metodo DELETE

            if (res?.success) {
                console.log(`Impianto "${nome}" eliminato logicamente.`);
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

<style scoped></style>