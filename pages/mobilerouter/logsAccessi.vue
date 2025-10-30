<!-- pages/mobilerouter/logsAccessi.vue -->
<template>
  <div class="relative contenitore_main">
    <div class="flex flex-row items-center justify-between">
      <h1 class="title">Log Accessi</h1>
      <UButton icon="i-lucide-download" label="Esporta CSV" class="btn" @click="exportToCSV" />
    </div>

    <div class="grid grid-cols-1 xl:grid-cols-4 gap-3">
      <ClientOnly>
        <USelectMenu v-model="selectedSito" :items="autocomplete.sito" label-key="schema_name" value-key="schema_name"
          placeholder="Seleziona sito" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
          :ui="{ input: 'pl-7' }" />
      </ClientOnly>
      <UButtonGroup>
        <UButton variant="subtle" color="neutral" @click="shiftMonth(true, false, 1)"
          icon="lucide:arrow-left-from-line" />
        <UButton variant="subtle" color="neutral" @click="shiftMonth(true, true, 1)"
          icon="lucide:arrow-right-from-line" />
        <UPopover>
          <UButton class="justify-center w-full" color="neutral" variant="subtle" icon="i-lucide-calendar">
            <template v-if="dateRange.start">
              <template v-if="dateRange.end">
                {{ df.format(dateRange.start.toDate(getLocalTimeZone())) }} -
                {{ dateRange.end.compare(today(getLocalTimeZone()).add({ days: 1 })) === 0 ? 'Oggi' :
                  df.format(dateRange.end.toDate(getLocalTimeZone())) }}
              </template>

              <template v-else>
                {{ df.format(dateRange.start.toDate(getLocalTimeZone())) }}
              </template>
            </template>
            <template v-else>
              Scegli un range di date
            </template>
          </UButton>

          <template #content>
            <UCalendar v-model="dateRange" class="p-2" :ui="{ body: 'flex flex-row' }" paged-navigation
              :number-of-months="$device.isMobile ? 1 : 3" range preventDeselect :week-starts-on="1"
              :max-value="today(getLocalTimeZone()).add({ days: 1 })" />
          </template>
        </UPopover>
        <UButton variant="subtle" color="neutral" @click="shiftMonth(false, false, 1)"
          icon="lucide:arrow-left-from-line" />
        <UButton variant="subtle" color="neutral" @click="shiftMonth(false, true, 1)"
          icon="lucide:arrow-right-from-line" />
      </UButtonGroup>

      <UInput :model-value="table?.tableApi?.getColumn('username')?.getFilterValue() as string"
        placeholder="Filtra username..."
        @update:model-value="table?.tableApi?.getColumn('username')?.setFilterValue($event)" />
      <UInput placeholder="Filtro generale" v-model="globalFilter" icon="i-lucide-search" :ui="{ base: 'pl-8' }" />
    </div>

    <!-- <USeparator :label="`Log trovati: ${!loading ? total : ''}`"
            :ui="{ border: 'border-transparent', label: 'text-background-top' }" /> -->
    <p class="found">{{ `Log trovati: ${loading ? '' : total}` }}</p>

    <UTable v-if="loading" :data="caricamentoItems" :columns="logColumns" loading loading-color="primary"
      loading-animation="carousel" :ui="{ tr: 'blur-xs' }" />
    <UTable v-else-if="logAccessi.length" :data="logAccessi" :columns="logColumns" v-model:global-filter="globalFilter"
      v-model:column-filters="columnFilters" sticky ref="table"
      class="max-h-[55svh] xl:max-h-10/12 bg-background-top rounded-lg"
      :ui="{ base: 'rounded-lg', thead: 'bg-background-top', td: 'py-2.5 text-default' }" />

    <div class="mt-4 mb-2.5 xl:mt-8 xl:mb-0 flex items-center justify-center gap-x-5">
      <UPagination v-model:page="page" :items-per-page="pageSize" :total="total" :show-edges="!$device.isMobile"
        :sibling-count="$device.isMobile ? 2 : 1" color="neutral" variant="soft" />
      <div>
        <UBadge color="neutral" variant="outline" class="flex flex-col xl:flex-row">
          <span class="text-xs text-center">Righe/Pagina</span>
          <UInputNumber v-model="pageSize" :min="10" :max="total" orientation="vertical" variant="soft" class="max-w-16"
            :ui="{ increment: '*:text-background', decrement: '*:text-background' }" />
        </UBadge>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFiltersStore } from '@/stores/filters'
import { ref, watch, onMounted, computed } from 'vue'
import type { TableColumn } from '@nuxt/ui'
import { h, resolveComponent } from 'vue'
import { DateFormatter, getLocalTimeZone, today } from '@internationalized/date'
const UBadge = resolveComponent('UBadge')
const UButton = resolveComponent('UButton')

const filtriLogs = useFiltersStore().logsAccessi
const df = new DateFormatter('it-IT', {
  dateStyle: 'medium'
})
const dateRange = shallowRef({
  start: today(getLocalTimeZone()).subtract({ months: 2 }),
  end: today(getLocalTimeZone()).add({ days: 1 })
})

const selectedSito = ref(filtriLogs.sito)
const globalFilter = ref(filtriLogs.generale)
const page = ref(filtriLogs.pagina)
const pageSize = ref(filtriLogs.pageSize)

const logAccessi = ref<any[]>([])
const total = ref(0)
const loading = ref(false)

const table = useTemplateRef('table')

const columnFilters = ref([
  {
    id: 'username',
    value: ''
  }
])

const autocomplete = ref({
  sito: [{ schema_name: '' }],
})

watch(selectedSito, (val) => filtriLogs.sito = val)
watch(globalFilter, (val) => filtriLogs.generale = val)
watch(page, (val) => filtriLogs.pagina = val)
watch(pageSize, (val) => filtriLogs.pageSize = val)

watch([dateRange, selectedSito, page, pageSize], fetchLogs)
const { start, finish } = useLoadingIndicator()
onMounted(() => {
  start({ force: true })
  fetchLogs()
})

const { tenant } = useTenant()
async function fetchLogs() {
  loading.value = true
  try {
    const data = await $fetch('/api/mobilerouter/logs', {
      params: {
        // filtro: filtro.value,
        sito: selectedSito.value,
        page: page.value,
        perPage: pageSize.value,
        startDate: dateRange.value.start.toString(),
        endDate: dateRange.value.end.toString()
      }
    })
    logAccessi.value = data.data
    // console.log("Siti from api:", data.siti)
    autocomplete.value.sito = data.siti || []
    const schema = String(tenant.value)
    // console.log(tenant.val\)
    data.siti.map(sito => sito.schema_name === schema && !selectedSito.value ? selectedSito.value = schema : null)
    total.value = data.pagination?.total || 0
  } catch (e) {
    console.error('Errore fetch logs:', e)
  } finally {
    loading.value = false
    finish()
  }
}

async function fetchAllLogs() {
  let allLogs
  try {
    const data = await $fetch('/api/mobilerouter/logs', {
      params: {
        all: true,
        sito: selectedSito.value,
        startDate: dateRange.value.start.toString(),
        endDate: dateRange.value.end.toString()
      }
    })
    allLogs = data.data
  } catch (e) {
    console.error('Errore fetch AllLogs:', e)
  } finally {
    return allLogs
  }
}

const shiftMonth = (start: boolean, forward: boolean, months: number) => {
  if (start) {
    if (forward) dateRange.value = { start: dateRange.value.start.add({ months: months }), end: dateRange.value.end }
    else dateRange.value = { start: dateRange.value.start.subtract({ months: months }), end: dateRange.value.end }
  }
  else {
    if (forward) dateRange.value = { start: dateRange.value.start, end: dateRange.value.end.add({ months: months }) }
    else dateRange.value = { start: dateRange.value.start, end: dateRange.value.end.subtract({ months: months }) }
  }
}

const caricamentoItems = computed(() => Array.from({ length: pageSize.value }, () => Items.value))
const Items = ref({
  Username: 'username',
  Esito: 'true',
  Ip: '192.168.1.1, 172.16.16.1',
  Useragent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36 Edg/134.0.0.0',
  Username_ok: 'true',
  Password_ok: 'true',
  Bloccato: 'false',
  Dataora: '2025-12-25T09:30:00.000Z'
})

const logColumns: TableColumn<unknown>[] = [
  // {
  //     header: 'Id',
  //     accessorKey: 'id'
  // },
  {
    header: 'Data Accesso',
    accessorKey: 'dataora',
    cell: ({ row }) => {
      return new Date(row.getValue('dataora')).toLocaleString('it-IT')
    }
  },
  {
    header: 'Username',
    accessorKey: 'username'
  },
  {
    header: 'Esito',
    accessorKey: 'esito',
    cell: ({ row }) => {
      const color = {
        true: 'success' as const,
        false: 'error' as const,
      }[String(row.getValue('esito')) as 'true' | 'false']
      const icon = {
        true: 'lucide:thumbs-up' as const,
        false: 'lucide:thumbs-down' as const,
      }[String(row.getValue('esito')) as 'true' | 'false']

      return h(UBadge, { icon, variant: 'subtle', color }, () =>
        row.getValue('esito')
      )
    }
  },
  {
    header: 'Indirizzo IP',
    accessorKey: 'ip'
  },
  {
    header: 'User Agent',
    accessorKey: 'useragent',
    cell: ({ row }) =>
      h(resolveComponent('UTooltip'), {
        text: row.getValue('useragent'),
        content: { side: 'top' }
      }, {
        default: () =>
          h('div', {
            class: 'max-w-[250px] truncate'
          }, row.getValue('useragent'))
      })
  },
  {
    header: 'Username OK',
    accessorKey: 'username_ok',
    cell: ({ row }) => {
      const value = String(row.getValue('username_ok'))
      if (value !== 'true' && value !== 'false') {
        return null
      }
      const color = {
        true: 'success' as const,
        false: 'error' as const,
      }[value as 'true' | 'false']
      const icon = {
        true: 'lucide:check' as const,
        false: 'lucide:x' as const,
      }[value as 'true' | 'false']

      return h(UBadge, { icon, variant: 'subtle', color }, () =>
        row.getValue('username_ok')
      )
    }
  },
  {
    header: 'Password OK',
    accessorKey: 'password_ok',
    cell: ({ row }) => {
      const value = String(row.getValue('password_ok'))
      if (value !== 'true' && value !== 'false') {
        return null
      }
      const color = {
        true: 'success' as const,
        false: 'error' as const,
      }[value as 'true' | 'false']
      const icon = {
        true: 'lucide:check' as const,
        false: 'lucide:x' as const,
      }[value as 'true' | 'false']

      return h(UBadge, { icon, variant: 'subtle', color }, () =>
        row.getValue('password_ok')
      )
    }
  },
  {
    header: 'Bloccato',
    accessorKey: 'bloccato',
    cell: ({ row }) => {
      const value = String(row.getValue('bloccato'))
      if (value !== 'true' && value !== 'false') {
        return null
      }
      const color = {
        true: 'error' as const,
        false: 'success' as const,
      }[value as 'true' | 'false']
      const icon = {
        true: 'lucide:check' as const,
        false: 'lucide:x' as const,
      }[value as 'true' | 'false']

      return h(UBadge, { icon, variant: 'subtle', color }, () =>
        row.getValue('bloccato')
      )
    }
  },
  // {
  //     header: 'Id Sessione',
  //     accessorKey: 'jsessionid'
  // },
]

const headerMap: Record<string, string> = {
  dataora: 'Data Accesso',
  username: 'Username',
  esito: 'Esito',
  ip: 'Indirizzo IP',
  useragent: 'User Agent',
  username_ok: 'Username OK',
  password_ok: 'Password OK',
  bloccato: 'Bloccato'
}

type LogColumn = TableColumn<unknown> & { accessorKey?: string }

const headers = (logColumns as LogColumn[])
  .filter(col => typeof col.accessorKey === 'string')
  .map(col => headerMap[col.accessorKey as string] || col.accessorKey)


async function exportToCSV() {
  const allLogs = await fetchAllLogs() // fetch completo, senza paginazione
  if (!allLogs || !allLogs.length) return

  // Estrai le intestazioni leggibili dalla definizione delle colonne
  const headers = logColumns
    .filter(col => typeof (col as LogColumn).accessorKey === 'string')
    .map(col => (typeof col.header === 'string' ? col.header : (col as LogColumn).accessorKey))

  // Estrai i dati tabellari
  const rows = allLogs.map(entry => {
    return logColumns
      .filter(col => typeof (col as LogColumn).accessorKey === 'string')
      .map(col => {
        const key = (col as LogColumn).accessorKey as string
        let value: any = ''

        // Gestione colonne speciali
        switch (key) {
          case 'dataora':
            value = new Date(entry[key]).toLocaleString('it-IT')
            break
          case 'esito':
            value = entry.username_ok && entry.password_ok ? 'OK' : 'KO'
            break
          case 'username_ok':
          case 'password_ok':
            value = entry[key] ? '✔️' : '❌'
            break
          case 'bloccato':
            value = entry[key] ? 'Sì' : 'No'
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
  link.setAttribute('download', `logAccessi_${selectedSito.value}_${dateRange.value.start.toString()}-${dateRange.value.end.toString()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

</script>