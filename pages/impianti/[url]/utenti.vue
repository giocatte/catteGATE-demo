<template>
  <div class="contenitore_main">
    <div class="flex flex-row justify-between items-center">
      <div class="flex flex-col w-fit">
        <NuxtLink :to="`/impianti/`" class="text-lg text-gray-200 hover:text-gray-400 flex items-center justify-start">
          <Icon name="ion:arrow-back" class="mr-1" />
          <p class="w-fit text-sm">Torna agli impianti</p>
        </NuxtLink>
        <h1 v-if="!loading" class="w-fit text-2xl font-bold text-green-600">{{ nomeImpianto }}</h1>
      </div>
    </div>
    <div v-if="loading" class="text-center py-4">
      <img src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." />
    </div>

    <div v-else class="flex flex-col gap-y-4">
      <USeparator label="Utenti già associati" color="primary" size="md" :ui="{ label: 'text-lg font-semibold' }" />
      <div class="flex flex-col gap-y-3">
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

      <USeparator label="Utenti associabili" color="info" size="md" :ui="{ label: 'text-lg font-semibold' }" />

      <USelectMenu v-model="utentiSelezionati" :items="utentiAssociabili.map(u => u.id)" multiple
        placeholder="Filtra utenti da visualizzare" color="info" size="xl"
        :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :content="{ side: 'top' }" />

      <div v-if="utentiAssociabili && utentiAssociabili.length" class="flex flex-col gap-y-3">
        <UCard v-for="utente in utentiFiltrati" :key="utente.id" variant="soft" :ui="{
          root: 'rounded-md border border-info shadow-sm overflow-hidden',
          header: 'p-2 sm:px-4 flex items-center justify-between bg-blue-100 text-gray-800 rounded-t-sm',
          body: 'p-2 sm:px-4 flex flex-row items-end justify-between',
          footer: 'p-2 sm:px-4'
        }">
          <template #header>
            <p class="font-semibold">Username: {{ utente.id }}</p>
          </template>
          <template #default>
            <div>
              <p>Email: {{ utente.id }}</p>
              <p>Categoria: {{ utente.data?.categoria || '-' }}</p>
              <p>Nome: {{ utente.data?.nome || utente.data?.cognome ? `${utente.data?.nome} ${utente.data?.cognome}` :
                '-' }}</p>
              <p>Valido: {{ utente.data?.valido ? 'Sì' : 'No' }}</p>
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
var nomeImpianto = ref('')

const utentiAssociati = ref<any[]>([])
const utentiAssociabili = ref<any[]>([])
const utentiSelezionati = ref<string[]>([])

const utentiFiltrati = computed(() =>
  utentiAssociabili.value.filter(u => utentiSelezionati.value.length === 0 || utentiSelezionati.value.includes(u.id))
)

onMounted(async () => {
  try {
    const url = route.params.url
    nomeImpianto.value = await $fetch(`/api/impianti/${url}`).then((data: any) => data.nome)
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
