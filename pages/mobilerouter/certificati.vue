<template>
    <div class="contenitore_main">
        <div class="flex flex-row items-center justify-between lg:mb-2">
            <h1 class="title">Certificati firmati</h1>
            <div class="w-fit gap-2.5 md:gap-8 flex flex-row items-center justify-between">
                <UButton :label="`${!$device.isMobile ? 'Esporta&nbsp;' : ''}CSV`" icon="lucide:download" class="btn"
                    @click="exportToCSV" />
                <UButton label="Nuovo" icon="lucide:circle-plus" class="btn" to="/mobilerouter/newCertificato" />
            </div>
        </div>


        <UTabs :items="items" color="primary" class="w-full lg:max-w-96 gap-0 xl:mb-2.5"
            v-on:update:model-value="adminToggle = !adminToggle" />
        <div class="mx-auto flex flex-row items-center gap-2.5 xl:gap-5 w-full">
            <UInput v-model="filtroSerialeCN" placeholder="Nome o URL" autofocus class="max-lg:flex-2/3 xl:w-xs">
                <template #trailing>
                    <UButton v-if="filtroSerialeCN.length" icon="lucide:x" @click="filtroSerialeCN = ''"
                        class="rounded-full p-0.5" />
                </template>
            </UInput>
            <UButton leading-icon="lucide:download" :trailing-icon="!$device.isMobile ? 'lucide:file-key' : null"
                :label="`Certificato&nbsp;Server`" class="btn max-lg:flex-1/3 justify-center"
                @click="downloadCaServer()" />
        </div>

        <p class="found">{{ `Certificati trovati: ${!loading ? adminToggle ? totalAdmin : total : ''}` }}</p>

        <UTable v-if="loading && !adminToggle" :data="caricamentoItems" :columns="certificatiColumns" loading
            loading-color="primary" loading-animation="carousel" :ui="{ tr: 'blur-xs' }" />
        <UTable v-else-if="loading && adminToggle" :data="caricamentoItemsAdmin" :columns="certificatiColumns" loading
            loading-color="primary" loading-animation="carousel" :ui="{ tr: 'blur-xs' }" />

        <UTable v-if="!loading && certificatiFirmati.length" v-show="!adminToggle" sticky :data="certificatiFirmati"
            :columns="certificatiColumns" class="max-h-[55svh] xl:max-h-10/12 bg-background-top rounded-lg"
            :ui="{ base: 'rounded-lg', thead: 'bg-background-top', td: 'py-2.5 text-default' }" />
        <UTable v-if="!loading && certificatiFirmatiAdmin.length" v-show="adminToggle" sticky
            :data="certificatiFirmatiAdmin" :columns="certificatiColumns"
            class="max-h-[55svh] xl:max-h-10/12 bg-background-top rounded-lg"
            :ui="{ base: 'rounded-lg', thead: 'bg-background-top', td: 'py-2.5 text-default' }" />

        <div class="mt-4 mb-2.5 xl:mt-8 xl:mb-0 flex items-center justify-center gap-x-5">
            <UPagination v-if="adminToggle" v-model:page="pageAdmin" :items-per-page="pageSizeAdmin" :total="totalAdmin"
                :show-edges="!$device.isMobile" :sibling-count="$device.isMobile ? 2 : 1" color="neutral"
                variant="soft" />

            <UPagination v-else v-model:page="page" :items-per-page="pageSize" :total="total"
                :show-edges="!$device.isMobile" :sibling-count="$device.isMobile ? 2 : 1" color="neutral"
                variant="soft" />
            <div>
                <UBadge color="neutral" variant="outline" class="flex flex-col xl:flex-row">
                    <span class="text-xs text-center">Righe/Pagina</span>
                    <UInputNumber v-if="adminToggle" v-model="pageSizeAdmin" :min="1" :max="totalAdmin"
                        orientation="vertical" variant="soft" class="max-w-16"
                        :ui="{ increment: '*:text-background', decrement: '*:text-background' }" />
                    <UInputNumber v-else v-model="pageSize" :min="10" :max="total" orientation="vertical" variant="soft"
                        class="max-w-16" :ui="{ increment: '*:text-background', decrement: '*:text-background' }" />
                </UBadge>
            </div>
        </div>
        <LazyConfirModal :title="modalTitle" :open="openModal" @close="handleModalClose" :options="[
            { label: 'No', value: false, color: 'error' }, { label: 'Sì', value: true, color: 'success' }
        ]" />
    </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import type { TabsItem, TableColumn } from '@nuxt/ui'
import { h, resolveComponent } from 'vue'
const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const UTooltip = resolveComponent('UTooltip')
const toast = useToast()

const items = ref<TabsItem[]>([
    {
        label: 'VPN Mobile Router',
        icon: 'lucide:router',
    },
    {
        label: 'VPN Amministrativa',
        icon: 'lucide:shield-user',
    }
])

const filtriCertificati = useFiltersStore().certificati
const page = ref(filtriCertificati.pagina)
const pageAdmin = ref(filtriCertificati.paginaAdmin)
const pageSize = ref(filtriCertificati.pageSize)
const pageSizeAdmin = ref(filtriCertificati.pageSizeAdmin)
const filtroSerialeCN = ref(filtriCertificati.serialeCN)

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

watch(filtroSerialeCN, (val) => filtriCertificati.serialeCN = val)
watch(page, (val) => filtriCertificati.pagina = val)
watch(pageAdmin, (val) => filtriCertificati.paginaAdmin = val)
watch([adminToggle, filtroSerialeCN, page, pageAdmin, pageSize, pageSizeAdmin], fetchCertificati)

const { start, finish } = useLoadingIndicator()
onMounted(() => {
    start({ force: true })
    fetchCertificati()
    // fetchAutocomplete()
})

async function fetchCertificati() {
    loading.value = true
    try {
        let data;
        if (adminToggle.value) data = await $fetch('/api/mobilerouter/certificati', { params: { filtro: filtroSerialeCN.value, page: pageAdmin.value, perPage: pageSizeAdmin.value } })
        else data = await $fetch('/api/mobilerouter/certificati', { params: { filtro: filtroSerialeCN.value, page: page.value, perPage: pageSize.value } })
        certificatiFirmati.value = data.certificati
        // console.log("certificatiFirmati:", certificatiFirmati.value)
        certificatiFirmatiAdmin.value = data.certAdmin
        total.value = data.pagination?.totalCert || 0
        totalAdmin.value = data.paginationAdmin.totalCertAdmin || 0
    } catch (e) {
        console.error('Errore fetch certificati:', e)
    } finally {
        loading.value = false
        finish()
    }
}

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

const downloadCaServer = async () => {
    const link = document.createElement('a')
    link.href = `/api/mobilerouter/certificati/get-ca`
    link.download = ''
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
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
        if (cert.serial === '25') throw createError({ message: 'Non è possibile revocare il certificato generale Server VPN ;)', statusCode: 403 })
        const conferma = await chiediConferma(`Confermi la revoca del certificato CN="${cert.cn}"?`)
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
        toast.add({
            title: 'Certificato revocato',
            description: `Certificato Cn="${cert.cn}" revocato con successo.`,
            color: 'success',
            icon: 'ion:checkmark-circle-outline'
        });
    } catch (e) {
        console.error('Errore durante la revoca:', e)
        toast.add({
            title: 'Errore',
            description: `Errore nella revoca certificato CN="${cert.cn}", ${e}`,
            color: 'error',
            icon: 'ion:warning-outline'
        });
    }
}


const caricamentoItems = computed(() => Array.from({ length: pageSize.value }, () => Items.value))
const caricamentoItemsAdmin = computed(() => Array.from({ length: pageSizeAdmin.value }, () => Items.value))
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
        header: ({ column }) => {
            const isSorted = column.getIsSorted()

            return h(UButton, {
                color: 'neutral',
                variant: 'ghost',
                label: 'Valido da',
                icon: isSorted
                    ? isSorted === 'asc'
                        ? 'i-lucide-arrow-up-narrow-wide'
                        : 'i-lucide-arrow-down-wide-narrow'
                    : 'i-lucide-arrow-up-down',
                class: '-mx-2.5',
                onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
            })
        },
        accessorKey: 'notbefore',
        cell: ({ row }) => {
            return new Date(row.getValue('notbefore')).toLocaleString('it-IT')
        }
    },
    {
        header: ({ column }) => {
            const isSorted = column.getIsSorted()

            return h(UButton, {
                color: 'neutral',
                variant: 'ghost',
                label: 'Valido fino',
                icon: isSorted
                    ? isSorted === 'asc'
                        ? 'i-lucide-arrow-up-narrow-wide'
                        : 'i-lucide-arrow-down-wide-narrow'
                    : 'i-lucide-arrow-up-down',
                class: '-mx-2.5',
                onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
            })
        },
        accessorKey: 'notafter',
        cell: ({ row }) => {
            return new Date(row.getValue('notafter')).toLocaleString('it-IT')
        }
    },
    {
        header: ({ column }) => {
            const isSorted = column.getIsSorted()

            return h(UButton, {
                color: 'neutral',
                variant: 'ghost',
                label: 'Data revoca',
                icon: isSorted
                    ? isSorted === 'asc'
                        ? 'i-lucide-arrow-up-narrow-wide'
                        : 'i-lucide-arrow-down-wide-narrow'
                    : 'i-lucide-arrow-up-down',
                class: '-mx-2.5',
                onClick: () => column.toggleSorting(column.getIsSorted() === 'asc')
            })
        },
        accessorKey: 'datarevoca',
        cell: ({ row }) => {
            const dataval = row.getValue('datarevoca')
            let result
            if (dataval) {
                const date = new Date(row.getValue('datarevoca')).toLocaleString('it-IT')
                result = h(UBadge, { label: date, icon: 'lucide:calendar-x', variant: 'outline', color: 'error', class: 'font-semibold' })
            }
            else result = h(UBadge, { label: 'nessuna', icon: 'lucide:calendar-check', variant: 'ghost', color: 'neutral' })
            return result
        }
    },
    {
        header: 'Azioni',
        cell: ({ row }) => {
            const certificato = row.original as any
            return h('div', { class: 'flex gap-2 justify-evenly' }, [
                h(UTooltip, { text: 'Scarica certificato' }, () =>
                    h(UButton, {
                        icon: 'lucide:download',
                        variant: 'soft',
                        color: 'primary',
                        class: 'cursor-pointer',
                        onClick: () => downloadCrt(certificato)
                    })
                ),
                certificato.serial !== '25' ? h(UTooltip, { text: 'Revoca certificato' }, () =>
                    h(UButton, {
                        icon: 'lucide:ban',
                        variant: 'outline',
                        color: 'error',
                        class: 'cursor-pointer',
                        onClick: () => revocaCertificato(certificato)
                    })
                ) : ''
            ])
        }
    }

]


async function fetchAllCerts() {
    let allCerts
    try {
        const data = await $fetch('/api/mobilerouter/certificati?all=true')
        allCerts = data.certificati
    } catch (e) {
        console.error('Errore fetch AllCerts:', e)
    } finally {
        return allCerts
    }
}

const headerMap: Record<string, string> = {
    serial: 'Seriale',
    cn: 'Cn',
    notbefore: 'Valido da',
    notafter: 'Valido fino',
    datarevoca: 'Data revoca',
}

type CertColumn = TableColumn<unknown> & { accessorKey?: string }

const headers = (certificatiColumns as CertColumn[])
    .filter(col => typeof col.accessorKey === 'string')
    .map(col => headerMap[col.accessorKey as string] || col.accessorKey)


async function exportToCSV() {
    const allCerts = await fetchAllCerts() // fetch completo, senza paginazione
    if (!allCerts || !allCerts.length) return

    // Estrai le intestazioni leggibili dalla definizione delle colonne
    const headers = certificatiColumns
        .filter(col => typeof (col as CertColumn).accessorKey === 'string')
        .map(col => (typeof col.header === 'string' ? col.header : (col as CertColumn).accessorKey))

    // Estrai i dati tabellari
    const rows = allCerts.map(entry => {
        return certificatiColumns
            .filter(col => typeof (col as CertColumn).accessorKey === 'string')
            .map(col => {
                const key = (col as CertColumn).accessorKey as string
                let value: any = ''

                // Gestione colonne speciali
                switch (key) {
                    case 'notbefore':
                        value = new Date(entry[key]).toLocaleString('it-IT')
                        break
                    case 'notafter':
                        value = new Date(entry[key]).toLocaleString('it-IT')
                        break
                    case 'datarevoca':
                        value = new Date(entry[key]).toLocaleString('it-IT')
                        break
                    default:
                        value = entry[key]
                }

                return typeof value === 'string' || typeof value === 'number'
                    ? `"${String(value).replace(/"/g, '""')}"`
                    : '""'
            })
            .join(',')
    })


    const csvContent = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'certificati.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
}

</script>
