<template>
    <div class="p-4">
        <h1 class="text-xl font-bold">Modifica Impianto</h1>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <form @submit.prevent="salvaModifiche" class="grid grid-cols-2 gap-4">
                <input v-model="form.nome" placeholder="Nome impianto" class="input" />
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
const route = useRoute()
const url = route.params.url as string

const { data: impianto, pending, error } = await useFetch(`/api/impianti/${url}`)

const form = reactive({ ...impianto.value })

async function salvaModifiche() {
    const { data, error } = await useFetch(`/api/impianti/${url}`, {
        method: 'PUT',
        body: form
    })
    if (error.value) alert('Errore salvataggio')
    else alert('Modifica salvata')
}
</script>

<style scoped></style>
