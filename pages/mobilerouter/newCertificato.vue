<template>
    <div class="contenitore_main">
        <NuxtLink to="/mobilerouter/certificati" class="backLink">
            <Icon name="ion:arrow-back" />
            Torna ai Certificati Firmati
        </NuxtLink>
        <div class="flex flex-row items-center justify-between">
            <h1 class="title">Crea nuovo Certificato</h1>
        </div>
        <UContainer class="flex flex-col gap-5 mt-5">
            <form class="flex flex-row gap-x-2 items-end" @submit.prevent="createCRT">
                <UFormField label="Inserisci MAC LAN interna del mobilerouter a cui generare un nuovo certificato">
                    <UInput placeholder="MAC LAN interna mobilerouter" class="w-full" v-model="maclaninterna"
                        type="text" />
                </UFormField>
                <UButton class="btn" icon="lucide:arrow-right" type="submit" />
            </form>
            <div class="flex flex-row items-center gap-x-5 my-5">
                <p class="text-xl font-semibold">Certificati pendenti</p>
                <UButton label="Aggiorna" icon="lucide:refresh-ccw" @click="getPendingCerts" class="btn" />
            </div>
            <UCard v-for="certificato in pendingCerts" class="w-fit" :ui="{ body: 'flex flex-row items-center gap-4' }">
                <template #header>
                    <p>LAN MAC interna: <span class="font-semibold">{{ certificato.cn }}</span></p>
                    <p>Data richiesta: <span class="font-semibold">
                            {{ new DateFormatter('it-IT').format(new Date(certificato.datarichiesta)) }}
                        </span>
                    </p>
                </template>
                <template #default>
                    <UButton label="Rifiuta" color="error" variant="solid"
                        class="font-semibold shadow-2xl hover:shadow-xs" @click="approveCert(certificato, false)" />
                    <UButton label="Approva" color="primary" variant="solid"
                        class="font-semibold shadow-2xl hover:shadow-xs" @click="approveCert(certificato, true)" />
                </template>
            </UCard>
        </UContainer>
    </div>
</template>

<script setup lang="ts">
import { DateFormatter } from '@internationalized/date'
const pendingCerts = ref<Certificato[]>([])
const maclaninterna = ref('')

onMounted(() => {
    getPendingCerts()
})

interface Certificato {
    cn: string,
    datarichiesta: string,
    serial: string
}

const getPendingCerts = (async () => {
    const data = await $fetch('/api/mobilerouter/certificati/pendings')
    pendingCerts.value = data.certificati
})

const createCRT = (async () => {
    try {
        const res = await $fetch('/api/mobilerouter/certificati/create-csr', {
            method: 'POST',
            body: {
                cn: maclaninterna.value
            }
        })
        setTimeout(() => {
            getPendingCerts()
        }, 250);

    } catch (error) {
        console.error("Errore fetch create csr", error)
    }
})

const approveCert = (async (cert: Certificato, approve: boolean) => {
    try {
        const res = await $fetch('/api/mobilerouter/certificati/sign-csr', {
            method: 'POST',
            body: {
                approve: approve,
                cn: cert.cn
            }
        })
        console.log("res sign-cert:", res)
        if (res?.success === true)
            setTimeout(() => {
                getPendingCerts()
                downloadCRT(cert)
            }, 250);

    } catch (error) {
        console.error(`Errore ${approve ? 'approvazione' : 'rifiuto'} certificato, errore: ${error}`)
    }
})

const downloadCRT = (async (cert: Certificato) => {
    const link = document.createElement('a')
    link.href = `/api/mobilerouter/certificati/${cert.cn}`
    link.download = ''
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
})

</script>
