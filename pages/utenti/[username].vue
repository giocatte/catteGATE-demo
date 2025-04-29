<template>
    <div class="contenitore_main p-4">
        <NuxtLink to="/utenti" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
            <Icon name="ion:arrow-back" /> Torna alla lista utenti
        </NuxtLink>

        <h2 class="text-xl font-bold mb-4">Modifica Utente</h2>

        <form @submit.prevent="salvaModifiche" class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input v-model="form.username" placeholder="Username" class="input cursor-not-allowed" disabled />
            <input v-model="form.nome" placeholder="Nome" class="input" required />
            <input v-model="form.cognome" placeholder="Cognome" class="input" required />
            <input v-model="form.email" type="email" placeholder="Email" class="input" required />
            <select v-model="form.categoria" class="input">
                <option v-for="cat in categorieDisponibili" :key="cat" :value="cat">{{ cat }}</option>
            </select>
            <input v-model="form.societa" placeholder="Società" class="input" />
            <label class="flex items-center gap-2">
                <input type="checkbox" v-model="form.valido" /> Valido
            </label>
            <input v-model="form.usernameresponsabile" placeholder="Responsabile" class="input cursor-not-allowed" disabled />

            <div class="col-span-2">
                <button type="submit" class="button">Salva modifiche</button>
            </div>
        </form>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ref, reactive, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()
const username = route.params.username as string

const categorieDisponibili = ref(["Utente", "Amministratore", "SuperAmministratore"])

const form = reactive({
    username: '',
    nome: '',
    cognome: '',
    email: '',
    categoria: '',
    societa: '',
    valido: true,
    usernameresponsabile: ''
})

onMounted(async () => {
    const { data, error } = await useFetch(`/api/utenti/${username}`)
    if (!error.value && data.value) {
        Object.assign(form, data.value)
    }
})

async function salvaModifiche() {
    const { error } = await useFetch(`/api/utenti/${username}`, {
        method: 'PUT',
        body: form
    })

    if (error.value) alert('Errore salvataggio')
    else {
        alert('Modifiche salvate')
        router.push('/utenti')
    }
}
</script>

<style scoped></style>