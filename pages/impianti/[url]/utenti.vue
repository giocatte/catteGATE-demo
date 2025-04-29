<template>
  <div class="contenitore_main p-4">
    <NuxtLink :to="`/impianti/${route.params.url}`"
      class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
      <Icon name="ion:arrow-back" class="mr-1" /> Torna all'impianto
    </NuxtLink>

    <h2 class="text-xl font-bold mb-4">Utenti associati all'impianto</h2>

    <div v-if="loading" class="text-center py-4">
      <img src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." />
    </div>

    <div v-else>
      <h3 class="text-lg font-semibold mb-2 mt-6">Utenti già associati</h3>
      <div class="grid grid-cols-3 grid-flow-row gap-4 mb-4">
        <UCard v-for="utente in utentiAssociati" :key="utente.id" variant="soft" :ui="{
          root: 'rounded-md border border-green-400 shadow-sm',
          header: 'p-2 sm:px-4 flex items-center justify-between bg-green-200 text-gray-800 rounded-t-sm',
          body: 'p-2 sm:px-4 flex flex-row items-end justify-between',
          footer: 'p-2 sm:px-4'
        }">
          <template #header>
            <div class="font-semibold">{{ utente.data?.nome || '' }} {{ utente.data?.cognome || '' }}</div>
          </template>
          <template #default>
            <div>
              <div>Email: {{ utente.id }}</div>
              <div>Categoria: {{ utente.data?.categoria || '-' }}</div>
              <div>Username: {{ utente.id }}</div>
              <div>Valido: {{ utente.data?.valido ? 'Sì' : 'No' }}</div>
            </div>
            <div>
              <NuxtLink :to="`/utenti/${utente.id}`">
                <Icon name="ion:person-remove-outline" class="text-red-600" />
              </NuxtLink>
            </div>
          </template>
        </UCard>
      </div>

      <h3 class="text-lg font-semibold mb-2 mt-6">Utenti associabili</h3>
      <div class="grid grid-cols-3 grid-flow-row gap-4 mb-4">
        <UCard v-for="utente in utentiDisponibili" :key="utente.id" variant="soft" :ui="{
          root: 'rounded-md border border-blue-300 shadow-sm',
          header: 'p-2 sm:px-4 flex items-center justify-between bg-blue-100 text-gray-800 rounded-t-sm',
          body: 'p-2 sm:px-4 flex flex-row items-end justify-between',
          footer: 'p-2 sm:px-4'
        }">
          <template #header>
            <div class="font-semibold">{{ utente.data?.nome || '' }} {{ utente.data?.cognome || '' }}</div>
          </template>
          <template #default>
            <div>
              <div>Email: {{ utente.id }}</div>
              <div>Categoria: {{ utente.data?.categoria || '-' }}</div>
              <div>Username: {{ utente.id }}</div>
              <div>Valido: {{ utente.data?.valido ? 'Sì' : 'No' }}</div>
            </div>
            <div>
              <NuxtLink :to="`/utenti/${utente.id}`">
                <Icon name="ion:person-add-outline" class="text-green-600" />
              </NuxtLink>
            </div>
          </template>
        </UCard>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
const loading = ref(true)
const utentiAssociati = ref<any[]>([])
const utentiDisponibili = ref<any[]>([])

onMounted(async () => {
  try {
    const { data: associatiData, error: err1 } = await useFetch(`/api/impianti/${route.params.url}/utenti?associati=true`)
    const { data: disponibiliData, error: err2 } = await useFetch(`/api/impianti/${route.params.url}/utenti?associati=false`)

    if (!err1.value && Array.isArray(associatiData.value)) {
      utentiAssociati.value = associatiData.value
    }
    if (!err2.value && Array.isArray(disponibiliData.value)) {
      utentiDisponibili.value = disponibiliData.value
    }
  } finally {
    loading.value = false
  }
})

</script>
