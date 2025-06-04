<!-- pages/mobilerouter/certificati.vue -->
<template>
    <div class="relative contenitore_main">
        <div class="flex flex-row items-center justify-between mb-2">
            <h1 class="text-2xl text-info-700 font-bold">Certificati firmati</h1>
            <UButton to="/mobilerouter/dispositivi/nuovo" label="Nuovo" icon="lucide:plus" variant="outline"
                color="info" />
        </div>

        <div class="grid grid-cols-1 xl:grid-cols-2 xl:grid-cols-4 gap-3 not-xl:mb-4">
            <UTabs :items="items" color="info" class="max-w-96" v-on:update:model-value="adminToggle = !adminToggle" />
        </div>

        <USeparator :label="`Certificati trovati: ${!loading ? adminToggle ? totalAdmin : total : ''}`" color="info" />

        <UTable v-if="loading" :data="caricamentoItems" :columns="certificatiColumns" loading loading-color="info"
            loading-animation="carousel" :ui="{ tr: 'blur-xs' }">
        </UTable>
        <UTable v-if="!loading && certificatiFirmati.length" v-show="!adminToggle" sticky :data="certificatiFirmati"
            :columns="certificatiColumns" />
        <UTable v-if="!loading && certificatiFirmatiAdmin.length" v-show="adminToggle" sticky
            :data="certificatiFirmatiAdmin" :columns="certificatiColumns" />

        <div class="not-xl:mt-4 mb-6 flex items-center justify-center gap-x-5">
            <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" show-edges :sibling-count="1"
                color="secondary" variant="soft" active-color="info" />
            <div>
                <UBadge color="secondary" variant="outline">
                    <span class="text-xs text-center">Righe/Pagina</span>
                    <UInputNumber v-model="pageSize" :min="5" :max="total" orientation="vertical" color="secondary"
                        variant="soft" class="max-w-16" />
                </UBadge>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import type { TabsItem, TableColumn } from '@nuxt/ui'
import { h, resolveComponent } from 'vue'
const UButton = resolveComponent('UBadge')

const items = ref<TabsItem[]>([
    {
        label: 'VPN Mobile Router',
        icon: 'lucide:router',
    },
    {
        label: 'VPN Amminstrativa',
        icon: 'lucide:shield-user',
    }
])

const filtro = ref('')
const selectedStato = ref<string[]>([])
const selectedSito = ref<string[]>([])
const page = ref(1)
const pageSize = ref(10)

const certificatiFirmati = ref<any[]>([])
const certificatiFirmatiAdmin = ref<any[]>([])
const total = ref(0)
const totalAdmin = ref(0)
const loading = ref(false)

const adminToggle = ref(false)

// const pageCount = computed(() => Math.ceil(total.value / pageSize))

const autocomplete = ref({
    sito: [] as string[],
})

watch([page, pageSize], fetchCertificati)

onMounted(() => {
    fetchCertificati()
    // fetchAutocomplete()
})

async function fetchCertificati() {
    loading.value = true
    try {
        const data = await $fetch('/api/mobilerouter/certificati', { params: { page: page.value, perPage: pageSize.value } })
        certificatiFirmati.value = data.certificati
        console.log("certificatiFirmati:", certificatiFirmati.value)
        certificatiFirmatiAdmin.value = data.certAdmin
        total.value = data.pagination?.totalCert || 0
        totalAdmin.value = data.paginationAdmin.totalCertAdmin || 0
    } catch (e) {
        console.error('Errore fetch certificati:', e)
    } finally {
        loading.value = false
    }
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
async function revocaCertificato(cert: any) {
    try {
        const conferma = confirm(`Confermi la revoca del certificato CN="${cert.cn}"?`)
        if (!conferma) return

        await $fetch('/api/mobilerouter/certificati/revoca', {
            method: 'POST' as any,
            body: {
                serial: cert.serial,
                cn: cert.cn,
                isAdmin: adminToggle.value
            }
        })
        await fetchCertificati()
        alert('Certificato revocato con successo.')
    } catch (e) {
        console.error('Errore durante la revoca:', e)
        alert('Errore durante la revoca del certificato.')
    }
}


const caricamentoItems = computed(() => Array.from({ length: pageSize.value }, () => Items.value))
const Items = ref({
    Serial: '1000',
    Cn: 'RemoteGATE VPN Server - Impianti',
    Notbefore: '2001-09-11T15:20:33.000Z',
    Notafter: '2001-09-11T15:20:33.000Z',
    Datarevoca: '2001-09-11T15:20:33.000Z'
})

const certificatiColumns: TableColumn<unknown>[] = [
    {
        header: 'Seriale',
        accessorKey: 'serial'
    },
    {
        accessorKey: 'cn',
        header: 'Cn'
    },
    {
        accessorKey: 'notbefore',
        header: 'Valido da',
        cell: ({ row }) => {
            const data = row.getValue('notbefore')
            return (typeof data === 'string' || typeof data === 'number' || data instanceof Date)
                ? new Date(data).toLocaleString('it-IT')
                : 'Non presente'
        }
    },
    {
        accessorKey: 'notafter',
        header: 'Valido fino',
        cell: ({ row }) => {
            const data = row.getValue('notafter')
            return (typeof data === 'string' || typeof data === 'number' || data instanceof Date)
                ? new Date(data).toLocaleString('it-IT')
                : 'Non presente'
        }
    },
    {
        accessorKey: 'datarevoca',
        header: 'Data revoca',
        cell: ({ row }) => {
            const data = row.getValue('datarevoca')
            return (typeof data === 'string' || typeof data === 'number' || data instanceof Date)
                ? new Date(data).toLocaleString('it-IT')
                : 'Non presente'
        }
    },
    {
        header: 'Azioni',
        cell: ({ row }) => {
            const certificato = row.original
            return h('div', { class: 'flex gap-2' }, [
                h(UButton, {
                    icon: 'lucide:download',
                    variant: 'soft',
                    color: 'info',
                    onClick: () => downloadCrt(certificato)
                }),
                h(UButton, {
                    icon: 'lucide:ban',
                    variant: 'outline',
                    color: 'red',
                    onClick: () => revocaCertificato(certificato)
                })
            ])
        }
    }

]

</script>
