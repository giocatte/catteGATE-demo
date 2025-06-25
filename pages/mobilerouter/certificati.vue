<!-- pages/mobilerouter/certificati.vue -->
<template>
    <div class="relative contenitore_main">
        <div class="flex flex-row items-center justify-between mb-2">
            <h1 class="title">Certificati firmati</h1>
            <NuxtLink to="/mobilerouter/newCertificato">
                <UButton label="Nuovo" icon="lucide:plus" class="btn" size="lg" />
            </NuxtLink>
        </div>

        <div class="not-xl:mb-4 flex flex-row justify-between items-center">
            <UTabs :items="items" color="primary" class="max-w-96"
                v-on:update:model-value="adminToggle = !adminToggle" />
        </div>

        <ConfirModal :title="modalTitle" :open="openModal" @close="handleModalClose" :options="[
            { label: 'No', value: false, color: 'error' }, { label: 'Sì', value: true, color: 'success' }
        ]" />

        <p class="found">{{ `Certificati trovati: ${!loading ? adminToggle ? totalAdmin : total : ''}` }}</p>

        <UTable v-if="loading" :data="caricamentoItems" :columns="certificatiColumns" loading loading-color="primary"
            loading-animation="carousel" :ui="{ tr: 'blur-xs' }" />
        <UTable v-if="!loading && certificatiFirmati.length" v-show="!adminToggle" sticky :data="certificatiFirmati"
            :columns="certificatiColumns" class="max-h-[55svh] xl:max-h-10/12 bg-background-top rounded-lg p-2"
            :ui="{ base: 'rounded-lg', thead: 'bg-background-top', td: 'px-1.5 py-2.5 text-default' }" />
        <UTable v-if="!loading && certificatiFirmatiAdmin.length" v-show="adminToggle" :data="certificatiFirmatiAdmin"
            :columns="certificatiColumns" sticky ref="table"
            class="max-h-[55svh] xl:max-h-10/12 bg-background-top rounded-lg p-2"
            :ui="{ base: 'rounded-lg', thead: 'bg-background-top', td: 'px-1.5 py-2.5 text-default' }" />

        <div class="not-xl:mt-4 mb-6 flex items-center justify-center gap-x-5">
            <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" :show-edges="!$device.isMobile"
                :sibling-count="$device.isMobile ? 2 : 1" color="neutral" variant="soft" />
            <div>
                <UBadge color="neutral" variant="outline" class="flex flex-col xl:flex-row">
                    <span class="text-xs text-center">Righe/Pagina</span>
                    <UInputNumber v-model="pageSize" :min="10" :max="total" orientation="vertical" variant="soft"
                        class="max-w-16" :ui="{ increment: '*:text-background', decrement: '*:text-background' }" />
                </UBadge>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { ref, watch, onMounted, computed } from 'vue'
import type { TabsItem, TableColumn } from '@nuxt/ui'
import ConfirModal from '~/components/ConfirModal.vue'
import { h, resolveComponent } from 'vue'
const UButton = resolveComponent('UButton')
const toast = useToast()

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

const page = ref(1)
const pageSize = ref(useDevice().isMobile ? 15 : 15)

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
        // console.log("certificatiFirmati:", certificatiFirmati.value)
        certificatiFirmatiAdmin.value = data.certAdmin
        total.value = data.pagination?.totalCert || 0
        totalAdmin.value = data.paginationAdmin.totalCertAdmin || 0
    } catch (e) {
        console.error('Errore fetch certificati:', e)
    } finally {
        loading.value = false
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

function downloadCrt(cert: any) {
    const link = document.createElement('a')
    link.href = `/api/mobilerouter/certificati/${cert.cn}`
    link.download = ''
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}
async function revocaCertificato(cert: any) {
    try {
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
            description: `Certifiato CN="${cert.cn}" revocato con successo.`,
            color: 'success',
            icon: 'ion:checkmark-circle-outline'
        });
    } catch (e) {
        console.error('Errore durante la revoca:', e)
        toast.add({
            title: 'Errore',
            description: `Errore nella revoca certifiato CN="${cert.cn}", errore: ${e}`,
            color: 'error',
            icon: 'ion:warning-outline'
        });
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
            return new Date(row.getValue('datarevoca')).toLocaleString('it-IT')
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
                    color: 'primary',
                    class: 'cursor-pointer',
                    onClick: () => downloadCrt(certificato)
                }),
                h(UButton, {
                    icon: 'lucide:ban',
                    variant: 'outline',
                    color: 'error',
                    class: 'cursor-pointer',
                    onClick: () => revocaCertificato(certificato)
                })
            ])
        }
    }

]

</script>
