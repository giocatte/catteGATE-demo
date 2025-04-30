<template>
  <div class="contenitore_main p-4">
    <NuxtLink :to="`/impianti/`" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
      <Icon name="ion:arrow-back" class="mr-1" /> Torna agli impianti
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
              <button @click="aggiornaAssociazioni(utente.id, false)">
                <Icon name="ion:person-remove-outline" class="cursor-pointer text-red-600 hover:text-red-800"
                  size="20" />
              </button>
            </div>
          </template>
        </UCard>
      </div>

      <h3 class="text-lg font-semibold mb-2 mt-6">Utenti associabili</h3>
      <div class="grid grid-cols-4 grid-flow-row gap-4 mb-4">
        <UCard v-for="utente in utentiAssociabili" :key="utente.id" variant="soft" :ui="{
          root: 'rounded-md border border-blue-300 shadow-sm overflow-hidden',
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
              <button @click="aggiornaAssociazioni(utente.id, true)">
                <Icon name="ion:person-add-outline" class="cursor-pointer text-green-600 hover:text-green-800"
                  size="20" />
              </button>
            </div>
          </template>
        </UCard>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  middleware: 'auth'
})

import { useRoute } from 'vue-router'

const route = useRoute()
const loading = ref(true)
const utentiAssociati = ref<any[]>([])
const utentiAssociabili = ref<any[]>([])

onMounted(async () => {
  try {
    const url = route.params.url
    const { data: associati } = await useFetch(`/api/impianti/${url}/utenti`, { params: { associati: true } })
    const { data: associabili } = await useFetch(`/api/impianti/${url}/utenti`, { params: { associati: false } })

    if (Array.isArray(associati.value)) utentiAssociati.value = associati.value
    if (Array.isArray(associabili.value)) utentiAssociabili.value = associabili.value
  } finally {
    loading.value = false
  }
})

async function aggiornaAssociazioni(username: string, associare: boolean) {
  const url = route.params.url
  const body = associare
    ? { add: [username] }
    : { del: [username] }

  const { data, error } = await useFetch(`/api/impianti/${url}/utenti`, {
    method: 'POST',
    body
  })

  if (!error.value && data.value?.success) {
    // aggiorna le liste locali
    if (associare) {
      const utente = utentiAssociabili.value.find(u => u.id === username)
      if (utente) {
        utentiAssociati.value.push(utente)
        utentiAssociabili.value = utentiAssociabili.value.filter(u => u.id !== username)
      }
    } else {
      const utente = utentiAssociati.value.find(u => u.id === username)
      if (utente) {
        utentiAssociabili.value.push(utente)
        utentiAssociati.value = utentiAssociati.value.filter(u => u.id !== username)
      }
    }
  } else {
    alert('Errore aggiornamento associazioni')
  }
}

</script>
