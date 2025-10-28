<template>
    <div class="contenitore_main">
        <div v-if="utente?.username !== user.username" class="flex flex-row justify-between">
            <NuxtLink v-if="daStessaCategoria" to="/utenti" class="backLink">
                <Icon name="ion:arrow-back" />
                Torna alla lista utenti
            </NuxtLink>
            <NuxtLink v-else :to="prevRoute" class="backLink">
                <Icon name="ion:arrow-back" />
                Torna indietro
            </NuxtLink>
            <UButton v-if="user.isSuperAdmin" icon="ion:ios-trash-outline" label="Elimina Utente" color="error"
                variant="solid" class="font-semibold shadow-2xl hover:shadow-xs"
                @click="eliminaUtente(utente?.username)" />
        </div>
        <h1 class="title">Modifica Utente <span class="font-normal italic" v-if="utente?.email">{{ utente.email
                }}</span></h1>
        <div v-if="pending">Caricamento...</div>
        <div v-else>
            <UContainer>

                <LazyConfirModal :title="modalTitle" :open="openModal" @close="handleModalClose" :options="[
                    { label: 'No', value: false, color: 'error' }, { label: 'Sì', value: true, color: 'success' }
                ]" />

                <form @submit.prevent="salvaModifiche"
                    class="flex flex-col lg:grid lg:grid-cols-2 gap-3 lg:items-center">
                    <UFormField required label="Email">
                        <UInput required v-model="form.email" type="email" placeholder="Email" class="w-full"
                            disabled />
                    </UFormField>
                    <UFormField label="Nome">
                        <UInput v-model="form.nome" placeholder="Nome" class="w-full" />
                    </UFormField>
                    <UFormField label="Cognome">
                        <UInput v-model="form.cognome" placeholder="Cognome" class="w-full" />
                    </UFormField>
                    <UFormField label="Categoria" v-if="user.isAdmin">
                        <USelect
                            :disabled="utente?.email === user.email || utente?.categoria === Categoria.SuperAmministratore"
                            v-model="form.categoria" :items="categorieDisponibili" placeholder="Categoria"
                            class="w-full" />
                    </UFormField>
                    <UFormField label="Società">
                        <UInputMenu v-if="user.isSuperAdmin" type="text" v-model="form.societa" create-item
                            :items="societaItems" class="w-full" @create="createSocieta" />
                        <UInput v-else type="text" v-model="form.societa" class="w-full" />
                    </UFormField>
                    <UFormField label="Password" v-if="user.isSuperAdmin && user.username != username">
                        <UInput v-model="form.nuovaPassword" placeholder="Password" size="lg"
                            :type="showPassword ? 'text' : 'password'" class="w-full"
                            :ui="{ trailing: 'pe-1', base: 'no-edge-eye' }">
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
                        <UInput v-model="form.emailresponsabile" placeholder="Responsabile" disabled class="w-full" />
                    </UFormField>
                    <UButton type="submit" label="Salva utente" color="success" variant="solid" size="xl"
                        class="btn submit" icon="ion:checkmark-circle-outline" />
                </form>
            </UContainer>
        </div>
    </div>
</template>

<script setup lang="ts">
import { Categoria, categoriaOptions } from '@/server/utils/roles'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ref, reactive, onMounted } from 'vue'

const route = useRoute()
const router = useRouter()
const prevRoute = router.options.history.state.back?.toString()
const daStessaCategoria = computed(() => {
    if (!prevRoute) return false
    else if (route.path.includes(prevRoute)) return true
    return false
})
const toast = useToast()
const username = route.params.username as string
const showPassword = ref(false)
const user = useUserStore()

const categorieDisponibili = computed(() => {
    switch (user.categoria) {
        case Categoria.SuperAmministratore:
            return categoriaOptions
        case Categoria.Amministratore:
            return categoriaOptions.filter(opt => opt.value !== Categoria.SuperAmministratore)
        default:
            return categoriaOptions.filter(opt => opt.value === Categoria.Utente)
    }
})


const societaItems = ref<string[]>([])
function createSocieta(item: string) {
    if (!user.isSuperAdmin) {
        toast.add({ title: 'Non autorizzato', description: 'Il tuo Utente non dispone dei requisiti per poter aggiungere una Società nuova', color: 'warning', icon: 'ion:warning-outline' })
        return
    }
    societaItems.value.push(item)
    form.societa = item
}

const utente = ref<any>(null)
const pending = ref(true)
const error = ref<any>(null)

const fetchUtente = async () => {
    try {
        pending.value = true
        utente.value = await $fetch(`/api/remotegate/utenti/${username}`)

        // Popola il form con i dati aggiornati
        Object.assign(form, {
            username: utente.value?.username || '',
            nome: utente.value?.nome || '',
            cognome: utente.value?.cognome || '',
            email: utente.value?.email || '',
            categoria: utente.value?.categoria || '',
            societa: utente.value?.societa || '',
            valido: utente.value?.valido || false,
            usernameresponsabile: utente.value?.usernameresponsabile || '',
            emailresponsabile: utente.value?.emailresponsabile || ''
        })
    } catch (e) {
        error.value = e
    } finally {
        pending.value = false
        finish()
    }
}

const form = reactive<{
    username?: string
    nome?: string
    cognome?: string
    email?: string
    categoria?: Categoria
    societa?: string
    valido: boolean
    usernameresponsabile?: string
    emailresponsabile: string,
    nuovaPassword: string | null
}>({
    username: utente.value?.username,
    nome: utente.value?.nome,
    cognome: utente.value?.cognome,
    email: utente.value?.email,
    categoria: utente.value?.categoria as Categoria, // cast esplicito
    societa: utente.value?.societa,
    valido: true,
    usernameresponsabile: utente.value?.usernameresponsabile,
    emailresponsabile: utente.value?.emailresponsabile,
    nuovaPassword: null
})

const { start, finish } = useLoadingIndicator()
onMounted(() => {
    start({ force: true })
    fetchUtente()
    if (user.isAdmin) getAutocompleteFields()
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
    const confermato = await chiediConferma(`Confermi le modifiche apportate a ${utente.value?.email}?`)
    if (confermato) {
        if (!form.username || !user.isSuperAdmin) form.username = utente.value?.email.replace('.', '').replace('@', '.')
        const { error } = await useFetch(`/api/remotegate/utenti/${username}`, {
            method: 'PUT' as any,
            body: form
        })
        const pwdError = ref<string | null>(null)
        if (form.nuovaPassword) {
            const { error: pwderror } = await useFetch(`/api/remotegate/utenti/cambioPassword`, {
                method: 'PUT' as any,
                body: { nuovaPassword: form.nuovaPassword, username: form.username }
            })
            if (pwderror) pwdError.value = pwderror.value?.statusMessage || null
        }
        if (error.value || pwdError.value) toast.add({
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
        }
    }
}

async function eliminaUtente(username: string) {
    const confermato = await chiediConferma(`Sei sicuro di voler eliminare ${utente.value?.email}?`)
    if (confermato) {
        try {
            const { data, error } = await useFetch('/api/auth/logout', { method: 'POST', params: { username } })
            if (data.value) {
                try {
                    const { data, error } = await useFetch(`/api/remotegate/utenti/${username}`, {
                        method: 'DELETE' as any
                    });
                    if (data.value) {
                        toast.add({
                            title: 'Eliminazione',
                            description: `Utente '${utente.value?.email}' eliminato con successo!`,
                            color: 'success',
                            icon: 'ion:trash'
                        })
                        await navigateTo('/utenti');
                    }
                    else if (error.value) {
                        toast.add({
                            title: 'Eliminazione',
                            description: `Errore durante l'eliminazione di '${utente.value?.email}': ${error?.value.statusMessage}`,
                            color: 'error',
                            icon: 'ion:trash'
                        })
                    }
                } catch (err) {
                    toast.add({
                        title: 'Eliminazione',
                        description: `Impossibile eliminare l'utente '${utente.value?.email}'. Errore: ${err}`,
                        color: 'warning',
                        icon: 'ion:trash'
                    })
                }
            }
        } catch (error) {
            toast.add({
                title: 'Eliminazione',
                description: `Impossibile eliminare l'utente '${utente.value?.email}'. Errore: ${error}`,
                color: 'warning',
                icon: 'ion:trash'
            })
        }
    }
}
</script>

<style scoped></style>