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
import { Icon } from '#components'
import { DateFormatter } from '@internationalized/date'
const toast = useToast()
const pendingCerts = ref<Certificato[]>([])
const maclaninterna = ref('')
const certCSR = ref<Map<string, string>>(new Map())
const certKEY = ref<Map<string, string>>(new Map())

onMounted(() => {
    getPendingCerts()
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key?.startsWith('csr-')) {
            const cn = key.slice(4)
            const value = localStorage.getItem(key)
            if (value) certCSR.value.set(cn, atob(value))
        }
        if (key?.startsWith('key-')) {
            const cn = key.slice(4)
            const value = localStorage.getItem(key)
            if (value) certKEY.value.set(cn, atob(value))
        }
    }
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
            if (res.csr) {
                certCSR.value.set(maclaninterna.value, res.csr)
                localStorage.setItem(`csr-${maclaninterna.value}`, btoa(res.csr))
            }
            if (res.key) {
                certKEY.value.set(maclaninterna.value, res.key)
                localStorage.setItem(`key-${maclaninterna.value}`, btoa(res.key))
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
        const csr = certCSR.value.get(cert.cn)
        const key = certKEY.value.get(cert.cn)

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
            // Scarica i file CSR e KEY
            if (csr && key) {
                const serial = res?.data.serial > 0 ? res.data.serial : null
                toast.add({
                    title: 'Certificato creato',
                    description: `Il certificato per MAC='${cert.cn}' è stato creato con successo; Seriale='${serial}'.\nIl download dei file dovrebbe ora cominciare`,
                    icon: 'ion:download-outline',
                    color: 'success',
                    class: 'whitespace-pre-line'
                })
                setTimeout(() => {
                    const serialText = serial && serial > 0 ? `${serial} - ` : ''
                    downloadTextFile(`${serialText}${cert.cn}.csr`, csr)
                    downloadTextFile(`${serialText}${cert.cn}.key`, key)
                }, 1000);
            }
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

    // Rimuovi dal localStorage e dalla memoria
    localStorage.removeItem(`csr-${cert.cn}`)
    localStorage.removeItem(`key-${cert.cn}`)
    certCSR.value.delete(cert.cn)
    certKEY.value.delete(cert.cn)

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

const downloadStored = (cn: string) => {
    const csr = certCSR.value.get(cn)
    const key = certKEY.value.get(cn)
    if (csr && key) {
        downloadTextFile(`${cn}.csr`, csr)
        downloadTextFile(`${cn}.key`, key)

        // Rimuovi dal localStorage e dalla memoria
        localStorage.removeItem(`csr-${cn}`)
        localStorage.removeItem(`key-${cn}`)
        certCSR.value.delete(cn)
        certKEY.value.delete(cn)

        toast.add({
            title: 'Download completato',
            description: `File CSR e KEY per ${cn} scaricati ed eliminati.`,
            icon: 'ion:download-outline',
            color: 'primary'
        })
    } else {
        toast.add({
            title: 'Errore',
            description: `File non trovati in memoria.`,
            icon: 'ion:warning-outline',
            color: 'error'
        })
    }
}

</script>
