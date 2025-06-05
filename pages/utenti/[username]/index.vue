<template>
    <div class="contenitore_main">
        <NuxtLink v-if="utente?.username !== user.username" to="/utenti" class="backLink">
            <Icon name="ion:arrow-back" />
            Torna alla lista utenti
        </NuxtLink>
        <div class="flex flex-row justify-between">
            <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Modifica Utente</h1>
            <UButton v-if="user.isSuperAdmin && utente" icon="ion:ios-trash-outline" label="Elimina Utente"
                color="error" variant="outline" class="p-2" @click="eliminaUtente(utente?.username)" />
        </div>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <UContainer>
                <form @submit.prevent="salvaModifiche"
                    class="flex flex-col lg:grid lg:grid-cols-2 gap-3 lg:items-center">
                    <UFormField required label="Email">
                        <UInput required v-model="form.email" type="email" placeholder="Email" class="w-full"
                            disabled />
                        <!-- :disabled="!user.isSuperAdmin" /> -->
                    </UFormField>
                    <!-- <UFormField v-if="user.isSuperAdmin" label="Username">
                    <UInput v-model="form.username" placeholder="Username" class="w-full" />
                </UFormField> -->
                    <UFormField label="Nome">
                        <UInput v-model="form.nome" placeholder="Nome" class="w-full" />
                    </UFormField>
                    <UFormField label="Cognome">
                        <UInput v-model="form.cognome" placeholder="Cognome" class="w-full" />
                    </UFormField>
                    <UFormField label="Categoria" v-if="user.isSuperAdmin">
                        <USelect v-model="form.categoria" :items="categorieDisponibili" placeholder="Categoria"
                            class="w-full" />
                    </UFormField>
                    <UFormField label="Società">
                        <UInputMenu v-if="user.isSuperAdmin" v-model="form.societa" create-item :items="societaItems"
                            class="w-full" @create="createSocieta" />
                        <UInput v-else v-model="form.societa" class="w-full" />
                    </UFormField>
                    <UFormField label="Password" v-if="user.isSuperAdmin && user.username != username">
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
                    <UFormField label="Responsabile" v-if="user.isAdmin">
                        <UInput v-model="form.usernameresponsabile" placeholder="Responsabile" disabled
                            class="w-full" />
                    </UFormField>
                    <!-- <UFormField label="Validità utente">
                    <UCheckbox required v-model="form.valido" :description="form.valido ? 'Valido' : 'Non valido'"
                        color="success" :disabled="user.username === utente?.username" />
                </UFormField> -->
                    <UButton type="submit" label="Salva modifiche" color="success" variant="subtle" size="xl"
                        class="col-span-2 place-self-center w-full max-w-48 mt-8 justify-center font-semibold"
                        trailing-icon="ion:checkmark-circle-outline" />
                </form>
            </UContainer>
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

const societaItems = ref<string[]>([])
function createSocieta(item: string) {
    if (!user.isSuperAdmin) {
        toast.add({ title: 'Non autorizzato', description: 'Il tuo Utente non dispone dei requisiti per poter aggiungere una Società nuova', color: 'warning', icon: 'ion:warning-outline' })
        return
    }
    societaItems.value.push(item)
    form.societa = item
}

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
    username: utente.value?.username,
    nome: utente.value?.nome,
    cognome: utente.value?.cognome,
    email: utente.value?.email,
    categoria: utente.value?.categoria,
    societa: utente.value?.societa,
    valido: true,
    usernameresponsabile: utente.value?.usernameresponsabile,
    nuovaPassword: ''
})

onMounted(() => {
    getAutocompleteFields()
})


const getAutocompleteFields = (async () => {
    try {
        const data = await $fetch('/api/remotegate/utenti/autocomplete');
        if (data) {
            societaItems.value = data.societa || []
        }

    } catch (error) {
        console.error('Error fetching autocomplete data:', error);
    }
})


async function salvaModifiche() {
    if (form.nuovaPassword != null) {
        showPassword.value = false
        form.nuovaPassword = bcrypt.hashSync(form.nuovaPassword, 10)
    }
    if (!form.username || !user.isSuperAdmin) form.username = utente.value?.email.replace('.', '').replace('@', '.')
    const { error } = await useFetch(`/api/remotegate/utenti/${username}`, {
        method: 'PUT' as any,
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
                method: 'DELETE' as any
            });
            if (data.value) {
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