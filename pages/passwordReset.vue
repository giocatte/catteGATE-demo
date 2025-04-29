<script setup lang="ts">
definePageMeta({
    middleware: 'auth'
})

import { onMounted, ref } from 'vue'
import { useUserStore } from '@/stores/user'
import { useRouter, useRoute } from '#imports'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const username = ref('')
const nuovaPassword = ref('')
const confermaPassword = ref('')
const token = ref<string | null>(null)

const richiestaInviata = ref(false)

// Per Service Worker
onMounted(() => {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js').catch(console.error)
        navigator.serviceWorker.register('/sw.js').catch(console.error)
    }

    init()
})

// Simula init()
function init() {
    token.value = route.query.token as string || null
}

// Invio richiesta reset step 1
function inviaRichiestaReset() {
    if (!username.value) return
    // TODO: chiamata API per invio mail reset
    console.log(`Richiesta reset per ${username.value}`)
    richiestaInviata.value = true
}

// Conferma nuova password step 2
function confermaResetPassword() {
    if (nuovaPassword.value !== confermaPassword.value) {
        alert('Le password non coincidono')
        return
    }
    if (!token.value) {
        alert('Token mancante')
        return
    }
    // TODO: chiamata API per cambio password con token
    console.log(`Reset password con token ${token.value}`)
}

</script>

<template>
    <div id="contenuto">
        <div id="menu">
            <a href="https://www.criotherm.com">
                <img width="60" src="/images/czlogo.png" alt="Logo Criotherm" />
            </a>
            <span style="position: absolute; top: 10px; right: 25px; text-align: right;">
                scopri<br />
                <a href="https://www.criotherm.com/remotegate/">remoteGATE</a>
            </span>
        </div>

        <div id="contenitore" class="contenitore_main">
            <h1>I tuoi impianti remoti, <b>sempre con te</b></h1>
            <a href="https://www.remotegate.it">
                <img class="logo_login_remotegate" src="/images/logo.png" alt="RemoteGATE Logo" />
            </a>

            <template v-if="!token">
                <div id="istruzioniReset">
                    Inserire l'email dell'utenza per la quale si desidera richiedere il ripristino della password.
                    <br />
                    Se l'utenza risulterà valida e registrata, si riceverà entro pochi minuti una email di conferma.
                </div>

                <form @submit.prevent="inviaRichiestaReset" id="resetFirstStep" class="formstyle">
                    <input type="text" v-model="username" placeholder="email" />
                    <br />
                    <button type="submit" class="round-button">INVIA</button>
                </form>

                <div v-if="richiestaInviata" id="richiestaOK">
                    La richiesta è stata inviata correttamente. Controllare la propria casella email.
                </div>
            </template>

            <template v-else>
                <form @submit.prevent="confermaResetPassword" id="resetSecondStep" class="formstyle">
                    <span>Inserire la nuova password:</span>
                    <input type="password" v-model="nuovaPassword" placeholder="Nuova password" />
                    <p class="passwordError">*</p>

                    <span>Ripetere la nuova password:</span>
                    <input type="password" v-model="confermaPassword" placeholder="Conferma password" />
                    <p class="passwordError">*</p>

                    <input type="hidden" :value="token" />

                    <button type="submit" class="round-button">OK</button>
                </form>

                <div id="note_reset_psw">
                    <p>Attenzione: la password scelta deve rispettare i seguenti requisiti:</p>
                    <ul>
                        <li>deve essere lunga almeno 8 caratteri;</li>
                        <li>deve contenere almeno una lettera maiuscola;</li>
                        <li>deve contenere almeno una lettera minuscola;</li>
                        <li>deve contenere almeno un numero.</li>
                    </ul>
                </div>
            </template>

            <div class="text-center mx-auto my-auto">
                <img src="/images/spinningball.gif" class="worker" alt="Loading" />
            </div>

            <div id="log_message"></div>

            <NuxtLink to="/login" id="backlogin">Torna alla pagina di login</NuxtLink>
        </div>
    </div>
</template>

<style scoped>
#stats {
    display: none;
}
</style>
