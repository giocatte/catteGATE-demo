<template>
    <div class="contenitore_main">
        <NuxtLink v-if="utente?.username !== user.username" to="/utenti"
            class="text-lg text-gray-200 hover:text-gray-400 flex items-center">
            <Icon name="ion:arrow-back" />
            Torna alla lista utenti
        </NuxtLink>
        <div class="flex flex-row justify-between">
            <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Modifica Utente</h1>
            <UButton v-if="utente" icon="ion:ios-trash-outline" label="Elimina Utente" color="error" variant="outline"
                class="p-2" @click="eliminaUtente(utente?.username)" />
        </div>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <form @submit.prevent="salvaModifiche" class="flex flex-col lg:grid lg:grid-cols-2 gap-3 lg:items-center">
                <UFormField v-if="user.isSuperAdmin" description="Username">
                    <UInput v-model="form.username" placeholder="Username" class="w-full" />
                </UFormField>
                <UFormField description="Nome">
                    <UInput v-model="form.nome" placeholder="Nome" required class="w-full" />
                </UFormField>
                <UFormField description="Cognome">
                    <UInput v-model="form.cognome" placeholder="Cognome" required class="w-full" />
                </UFormField>
                <UFormField description="Email">
                    <UInput v-model="form.email" type="email" placeholder="Email" required class="w-full" />
                </UFormField>
                <UFormField description="Categoria">
                    <USelect v-model="form.categoria" :items="categorieDisponibili" placeholder="Categoria"
                        class="w-full" />
                </UFormField>
                <UFormField description="Società">
                    <UInput v-model="form.societa" placeholder="Società" class="w-full" />
                </UFormField>
                <UFormField label="Password" v-if="user.isAdmin">
                    <UInput v-model="form.nuovaPassword" placeholder="Password" size="lg"
                        :type="showPassword ? 'text' : 'password'" class="w-full" :ui="{ trailing: 'pe-1' }">
                        <template #trailing>
                            <UButton ref="showPasswordBtn" color="neutral" variant="link" size="sm"
                                :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showPassword" aria-controls="password"
                                @click="showPassword = !showPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UFormField description="Username responsabile">
                    <UInput v-model="form.usernameresponsabile" placeholder="Responsabile" disabled class="w-full" />
                </UFormField>
                <UFormField description="Validità utente">
                    <UCheckbox required v-model="form.valido" :description="form.valido ? 'Valido' : 'Non valido'"
                        color="success" :disabled="user.username === utente?.username" />
                </UFormField>
                <UButton type="submit" label="Salva modifiche" color="success" variant="subtle" size="xl"
                    class="col-span-2 place-self-center w-full max-w-48 mt-8 justify-center font-semibold"
                    trailing-icon="ion:checkmark-circle-outline" />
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
const toast = useToast()
const username = route.params.username as string
const showPassword = ref(false)
const user = useUserStore()
user.loadFromStorage()

const categorieDisponibili = ref(["Utente", "Amministratore", "SuperAmministratore"])


const { data: utente, pending, error } = await useAsyncData(() =>
    $fetch<{
        username: string
        nome: string
        cognome: string
        email: string
        categoria: string
        societa: string
        valido: boolean
        usernameresponsabile: string
    }>(`/api/remotegate/utenti/${username}`)
)

const form = reactive({
    username: user.isUtente ? utente.value?.email : utente.value?.username,
    nome: utente.value?.nome,
    cognome: utente.value?.cognome,
    email: utente.value?.email,
    categoria: utente.value?.categoria,
    societa: utente.value?.societa,
    valido: utente.value?.valido,
    usernameresponsabile: utente.value?.usernameresponsabile,
    nuovaPassword: ''
})

async function salvaModifiche() {
    if (form.nuovaPassword != null) {
        showPassword.value = false
        form.nuovaPassword = bcrypt.hashSync(form.nuovaPassword, 10)
    }
    const { error } = await useFetch(`/api/remotegate/utenti/${username}`, {
        method: 'PUT',
        body: form
    })

    if (error.value) toast.add({
        title: 'Errore',
        description: `Inserimento fallito: ${error.value?.message}`,
        color: 'error',
        icon: 'ion:warning-outline'
    })
    else {
        toast.add({
            title: 'Salvataggio',
            description: 'Modifiche salvate con successo!',
            color: 'success',
            icon: 'ion:checkmark-circle-outline'
        })
        form.nuovaPassword = ''
        // await navigateTo('/utenti')
    }
}

async function eliminaUtente(username: string) {
    if (confirm(`Sei sicuro di voler eliminare ${username}?`)) {
        try {
            const { data, error } = await useFetch(`/api/remotegate/utenti/${username}`, {
                method: 'DELETE'
            });
            if (data.value?.success) {
                toast.add({
                    title: 'Eliminazione',
                    description: `Utente '${username}' eliminato con successo!`,
                    color: 'success',
                    icon: 'ion:trash'
                })
                await navigateTo('/utenti');
            }
            else if (error.value) {
                toast.add({
                    title: 'Eliminazione',
                    description: `Errore durante l'eliminazione di '${username}': ${error?.value.statusMessage}`,
                    color: 'error',
                    icon: 'ion:trash'
                })
            }
        } catch (err) {
            toast.add({
                title: 'Eliminazione',
                description: `Impossibile eliminare l'utente '${username}'. Errore: ${err}`,
                color: 'warning',
                icon: 'ion:trash'
            })
        }
    }
}
</script>

<style scoped></style>