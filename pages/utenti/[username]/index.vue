<template>
    <div class="contenitore_main">
        <NuxtLink to="/impianti" class="text-lg text-gray-200 hover:text-gray-400 flex items-center">
            <Icon name="ion:arrow-back" />
            Torna alla lista impianti
        </NuxtLink>
        <div class="flex flex-row justify-between">
            <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Modifica Impianto</h1>
            <UButton v-if="utente" icon="ion:ios-trash-outline" label="Elimina Impianto" color="error" variant="outline"
                class="p-2" @click="eliminaUtente(utente?.username)" />
        </div>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <form @submit.prevent="salvaModifiche" class="flex flex-col md:grid md:grid-cols-2 gap-4">
                <input v-model="form.username" placeholder="Username" class="input cursor-not-allowed" disabled />
                <input v-model="form.nome" placeholder="Nome" class="input" required />
                <input v-model="form.cognome" placeholder="Cognome" class="input" required />
                <input v-model="form.email" type="email" placeholder="Email" class="input" required />
                <select v-model="form.categoria" class="input">
                    <option v-for="cat in categorieDisponibili" :key="cat" :value="cat">{{ cat }}</option>
                </select>
                <input v-model="form.societa" placeholder="Società" class="input" />
                <UInput v-model="form.nuovaPassword" placeholder="Password" variant="ghost" size="lg"
                    class="flex justify-between items-center border border-gray-300 rounded w-full text-base"
                    :type="showPassword ? 'text' : 'password'"
                    :ui="{ trailing: 'relative end-auto', base: 'rounded-none h-full px-2 py-1', root: 'bg-black text-white' }">
                    <template #trailing>
                        <UButton color="neutral" :icon="showPassword ? 'ion:eye-disabled' : 'ion:eye'" class="p-1.5"
                            :size="showPassword ? 'xl' : 'lg'"
                            :aria-label="showPassword ? 'Hide password' : 'Show password'" :aria-pressed="showPassword"
                            aria-controls="password" @click="showPassword = !showPassword">
                        </UButton>
                    </template>
                </UInput>
                <input v-model="form.usernameresponsabile" placeholder="Responsabile" class="input cursor-not-allowed"
                    disabled />
                <label class="flex items-center gap-2">
                    <input type="checkbox" v-model="form.valido" /> Valido
                </label>
                <div class="col-span-2">
                    <button type="submit" class="button">Salva modifiche</button>
                </div>
            </form>
        </div>
    </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ref, reactive, onMounted } from 'vue'
import bcrypt from 'bcryptjs'

const route = useRoute()
const router = useRouter()
const username = route.params.username as string
const showPassword = ref(false)

const categorieDisponibili = ref(["Utente", "Amministratore", "SuperAmministratore"])

const form = reactive({
    username: '',
    nome: '',
    cognome: '',
    email: '',
    categoria: '',
    societa: '',
    valido: true,
    usernameresponsabile: '',
    nuovaPassword: ''
})

const { data: utente, pending, error } = await useAsyncData(() =>
    $fetch<{
        username: string
        nome: string
        cognome: string
        email: string
        categoria: string
        societa: string
        valido: boolean
    }>(`/api/utenti/${username}`)
)

async function salvaModifiche() {
    form.nuovaPassword != null ? form.nuovaPassword = bcrypt.hashSync(form.nuovaPassword, 10) : null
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

async function eliminaUtente(username: string) {
    if (confirm(`Sei sicuro di voler eliminare ${username}?`)) {
        try {
            const res = await $fetch<{ success: boolean }>(`/api/utenti/${username}`, {
                method: 'DELETE'
            });

            if (res?.success) {
                console.log(`Utente "${username}" eliminato logicamente.`);
                await navigateTo('/utenti');
            } else {
                alert(`Impossibile eliminare l'utente. Riprovare.`);
            }
        } catch (error: any) {
            alert(`Errore durante l'eliminazione: ${error?.data?.message || error.message}`);
        }
    }
}
</script>

<style scoped></style>