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
                <UFormField label="Inserisci MAC LAN interna del mobileROUTER per generare un nuovo certificato">
                    <UInput placeholder="MAC LAN interna mobileROUTER" class="w-full" v-model="maclaninterna"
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
const toast = useToast()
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
        const res = await $fetch<{ success: Boolean, csr?: string, key?: string, found?: string }>('/api/mobilerouter/certificati/create-csr', {
            method: 'POST',
            body: {
                cn: maclaninterna.value
            }
        })
        if (!res.success && res.found?.length) {
            toast.add({
                title: 'Errore',
                description: res.found,
                icon: 'ion:warning-outline',
                color: 'error'
            })
        }
        else if (res.success) {
            if (res.csr && res.key) {
                toast.add({
                    title: 'Certificato creato',
                    description: `Il certificato per MAC='${maclaninterna.value}' è stato creato con successo.\nIl download dei file dovrebbe ora cominciare...`,
                    icon: 'ion:download-outline',
                    color: 'success',
                    class: 'whitespace-pre-line'
                })
                setTimeout(() => {
                    downloadTextFile(`${maclaninterna.value}.csr`, res.csr || '')
                    downloadTextFile(`${maclaninterna.value}.key`, res.key || '')
                }, 1000);
            }

            setTimeout(() => {
                getPendingCerts()
            }, 250)
        }

    } catch (error) {
        console.error("Errore fetch create-csr", error)
    }
})

const approveCert = async (cert: Certificato, approve: boolean) => {
    try {
        const res = await $fetch<{ success: boolean, data: { serial: number, status: string } }>('/api/mobilerouter/certificati/sign-csr', {
            method: 'POST',
            body: {
                approve,
                cn: cert.cn,
                // csr,
                // key
            }
        })

        if (res.success === true) {
            const serial = res?.data.serial > 0 ? res.data.serial : null
            cert.serial = serial?.toString() || ''
            toast.add({
                title: 'Certificato approvato',
                description: `Il certificato per MAC='${cert.cn}' è stato approvato con successo.\nIl download del Certificato Firmato con Seriale='${serial}' dovrebbe ora cominciare...`,
                icon: 'lucide:thumbs-up',
                color: 'success',
                class: 'whitespace-pre-line'
            })
            setTimeout(() => {
                downloadCrt(cert)
            }, 1000);
        }
        setTimeout(() => getPendingCerts(), 250)

    } catch (error) {
        console.error(`Errore ${approve ? 'approvazione' : 'rifiuto'} certificato, errore: ${error}`)
        toast.add({
            title: 'Errore',
            description: `Errore ${approve ? 'approvazione' : 'rifiuto'} certificato, errore: ${error}`,
            icon: 'ion:warning-outline',
            color: 'error'
        })
    }
}

function downloadTextFile(filename: string, text: string) {
    const blob = new Blob([text], { type: 'text/plain' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(link.href)
}


function downloadCrt(cert: any) {
    const link = document.createElement('a')
    link.href = `/api/mobilerouter/certificati/${cert.serial}`
    link.download = ''
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

</script>
