<template>
    <div class="p-4">
        <NuxtLink to="/impianti" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
            <Icon name="ion:arrow-back" />
            Torna alla lista impianti
        </NuxtLink>

        <h1 class="text-xl font-bold mb-4">Modifica Impianto</h1>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <form @submit.prevent="salvaModifiche" class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input v-model="form.nome" placeholder="Nome impianto" class="input" />
                <input v-model="form.url" placeholder="URL impianto" class="input" disabled />
                <input v-model="form.idmobilerouter" placeholder="MAC MobileRouter" class="input" />
                <input v-model="form.loginuser" placeholder="Login user" class="input" />
                <input v-model="form.percorsoiniziale" placeholder="Percorso iniziale" class="input" />
                <select v-model="form.scheme" class="input">
                    <option value="http">http</option>
                    <option value="https">https</option>
                </select>
                <input v-model="form.tipoimpianto" placeholder="Tipo impianto" class="input" />
                <input v-model="form.commessa" placeholder="Commessa" class="input" />
                <input v-model="form.cliente" placeholder="Cliente" class="input" />
                <input v-model="form.stato" placeholder="Stato" class="input" />
                <input v-model="form.scadenzaimpianto" type="date" class="input" />

                <button type="submit" class="button col-span-2">Salva modifiche</button>
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { reactive } from 'vue'
const route = useRoute()
const router = useRouter()
const url = route.params.url as string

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
    }>(`/api/impianti/${url}`)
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
        useFetch(`/api/impianti/${url}`, {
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

</script>

<style scoped></style>