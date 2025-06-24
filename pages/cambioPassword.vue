<template>
    <div class="relative contenitore_main">
        <div class="flex flex-row items-center justify-start">
            <h1 class="title">Cambio password</h1>
        </div>
        <UContainer>
            <!-- <div class="w-full min-h-20 my-5">
                <UAlert v-show="pwdError" title="Errore" icon="ion:warning-outline" variant="solid"
                    :description="pwdError" color="error" />
            </div> -->
            <form v-if="utente" @submit.prevent="cambioPassword"
                class="w-full flex flex-col xl:grid xl:grid-cols-3 gap-y-5 xl:gap-3">
                <UFormField label="Vecchia password" required class="row-start-1 col-start-1">
                    <UInput required v-model="oldPassword" placeholder="Vecchia password" size="lg" class="w-full"
                        :ui="{ trailing: 'pe-1' }" :type="showOldPassword ? 'text' : 'password'"
                        :disabled="!utente.password || (callCompare().verifica === 'dbPwd' && callCompare().esito === false)"
                        @change="callCompare">
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showOldPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showOldPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showOldPassword" aria-controls="password"
                                @click="showOldPassword = !showOldPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UFormField label="Nuova password" required class="row-start-1 col-start-2">
                    <UInput required v-model="newPassword" placeholder="Nuova password" size="lg" class="w-full"
                        :ui="{ trailing: 'pe-1' }" :type="showNewPassword ? 'text' : 'password'"
                        :disabled="oldPassword === '' || (comparePasswords().verifica === 'oldPwd' && comparePasswords().esito === false)"
                        @change="comparePasswords">
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showNewPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showNewPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showNewPassword" aria-controls="confirmPassword"
                                @click="showNewPassword = !showNewPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UFormField label="Conferma Nuova password" required class="row-start-1 col-start-3">
                    <UInput required v-model="confirmPassword" placeholder="Conferma Nuova password" size="lg"
                        class="w-full" :ui="{ trailing: 'pe-1' }" :type="showConfirmPassword ? 'text' : 'password'"
                        :disabled="newPassword === '' || (comparePasswords().verifica === 'newPwd' && comparePasswords().esito === false) || (comparePasswords().verifica === 'oldPwd' && comparePasswords().esito === false)"
                        @change="comparePasswords">
                        <template #trailing>
                            <UButton color="neutral" variant="link" size="sm"
                                :icon="showConfirmPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                                :aria-label="showConfirmPassword ? 'Hide password' : 'Show password'"
                                :aria-pressed="showConfirmPassword" aria-controls="confirmPassword"
                                @click="showConfirmPassword = !showConfirmPassword" />
                        </template>
                    </UInput>
                </UFormField>
                <UButton :disabled="!enableSubmit" type="submit" label="Salva" color="success" variant="solid" size="xl"
                    class="row-start-2 col-start-2 place-self-center btn w-44 mt-5 justify-center"
                    icon="ion:checkmark-circle-outline" />
            </form>
        </UContainer>
        <p v-if="error" class="text-error font-semibold text-2xl">{{ error }}</p>
        <p v-if="success" class="text-success font-semibold text-2xl">Password aggiornata con successo! Verrai
            reindirizzato al
            login...
        </p>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useUserStore } from '@/stores/user'
import bcrypt from 'bcryptjs'

const user = useUserStore()

const showOldPassword = ref(false)
const showNewPassword = ref(false)
const showConfirmPassword = ref(false)
const pwdError = ref('')
const enableSubmit = ref(false)

onMounted(() => comparePasswords())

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
        password: string
    }>(`/api/remotegate/utenti/${user.username}`)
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

const oldPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");
const success = ref(false);
const toast = useToast()

const callCompare = () => {
    let res = { verifica: 'general', esito: false }
    setTimeout(() => {
        res = comparePasswords()
    }, 300)
    return res
}

const comparePasswords = () => {
    // console.log("comparePasswords")
    if (!utente.value?.password) {
        pwdError.value = 'Errore nel recupero password Utente, eseguire Logout-Login. Se il probelma persiste contattare un amministratore.'
        return { verifica: 'dbPwd', esito: false }
    }
    else if (oldPassword.value) {
        // console.log("oldpassword", oldPassword.value)
        // console.log("utente.value?.password", utente.value?.password)
        const matchOld = bcrypt.compareSync(oldPassword.value, utente.value?.password || '')
        // console.log("match", matchOld)
        if (!matchOld) {
            pwdError.value = 'Password diversa da quella Corrente.'
            return { verifica: 'oldPwd', esito: false }
        }
        else pwdError.value = ''
    } if (newPassword.value) {
        // console.log("newpasswd", newPassword.value)
        if (newPassword.value === oldPassword.value) {
            pwdError.value = 'La Nuova Password deve essere diversa da quella Corrente.'
            return { verifica: 'newPwd', esito: false }
        }
        else pwdError.value = ''
    } if (confirmPassword.value) {
        // console.log("confpassword", confirmPassword.value)
        if (confirmPassword.value !== newPassword.value) {
            pwdError.value = 'Conferma Password diversa dalla Nuova Password.'
            return { verifica: 'confPwd', esito: false }
        }
        else {
            // console.log("no problem")
            pwdError.value = ''
            enableSubmit.value = true
            return { verifica: 'final', esito: true }
        }
    }
    return { verifica: 'general', esito: false }
}

watch(pwdError, (val) => {
    if (val.length) {
        toast.add({
            title: 'Errore',
            description: val,
            color: 'error',
            icon: 'ion:warning-outline'
        })
        setTimeout(() => {
            pwdError.value = ''
        }, 5000);
    } else (toast.clear)
}, { immediate: true })

const cambioPassword = async () => {
    if (comparePasswords()) {
        try {
            showOldPassword.value = false
            showNewPassword.value = false
            showConfirmPassword.value = false
            form.nuovaPassword = bcrypt.hashSync(confirmPassword.value, 10)
            oldPassword.value = ''
            newPassword.value = ''
            confirmPassword.value = ''
            const { error } = await useFetch(`/api/remotegate/utenti/${user.username}`, {
                method: 'PUT' as any,
                body: form
            })
            if (error.value) toast.add({
                title: 'Errore',
                description: `Cambio password fallito: ${error.value?.message}`,
                color: 'error',
                icon: 'ion:warning-outline'
            })
            else {
                toast.add({
                    title: 'Cambio password',
                    description: 'Password cambiata con successo! Verrai reindirizzato alla login a breve...',
                    color: 'success',
                    icon: 'ion:checkmark-circle-outline'
                })
                setTimeout(() => {
                    user.clearUser()
                }, 3500);
            }
        } catch (error) {
            toast.add({
                title: 'Errore',
                description: `Errore imprevisto: ${error}`,
                color: 'error',
                icon: 'ion:warning-outline'
            })
        }
    }
}
</script>