<template>
  <div class="contenitore_main p-4">
    <div class="flex justify-between mb-6">
      <NuxtLink to="/" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
        <Icon name="ion:arrow-back" />
        Torna alla Home
      </NuxtLink>
      <h1 class="text-2xl font-bold mb-4">Lista Utenti</h1>
      <NuxtLink v-if="user?.categoria !== 'Utente'" to="/utenti/nuovo" class="button flex items-center w-fit">
        <Icon name="ion:add-circle-outline" size="24"></Icon>Nuovo Utente
      </NuxtLink>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
      <input v-model="search.nome" placeholder="Nome" class="input" />
      <input v-model="search.cognome" placeholder="Cognome" class="input" />
      <input v-model="search.email" placeholder="Email" class="input" />
      <select v-if="categorieDisponibili" v-model="search.categoria" class="select">
        <option value="">Tutte le categorie</option>
        <option v-for="cat in categorieDisponibili" :key="cat" :value="cat">{{ cat }}</option>
      </select>
    </div>

    <div v-if="loading" class="text-center">
      <img src="/images/spinningball.gif" class="worker mx-auto" />
    </div>
    <div class="p-4 flex flex-col gap-y-4">
      <UCard v-for="utente in utentiFiltrati" :key="utente.username" variant="soft" :ui="{
        root: 'rounded-md border border-gray-300 shadow-sm',
        header: 'p-2 sm:px-4 flex items-center justify-between bg-gray-300 text-gray-800 rounded-t-sm',
        body: 'p-2 sm:px-4 flex flex-row items-end justify-between',
        footer: 'p-2 sm:px-4'
      }">
        <template #header>
          <div class="font-semibold">{{ utente.nome }} {{ utente.cognome }}</div>
        </template>
        <template #default>
          <div>
            <div>Email: {{ utente.email }}</div>
            <div>Categoria: {{ utente.categoria }}</div>
            <div>Username: {{ utente.username }}</div>
            <div>Valido: {{ utente.valido ? 'Sì' : 'No' }}</div>
          </div>
          <div class="flex gap-x-2">
            <NuxtLink :to="`/utenti/${utente.username}/impianti`">
              <Icon name="ion:network" size="22" class="text-blue-400"></Icon>
            </NuxtLink>
            <NuxtLink :to="`/utenti/${utente.username}`">
              <Icon name="ion:edit" size="22" class="text-green-400"></Icon>
            </NuxtLink>
          </div>
        </template>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
const user = useUserStore()
user.loadFromStorage()

interface Utente {
  username: string
  nome: string
  cognome: string
  email: string
  categoria: string
  valido: boolean
}

const utenti = ref<Utente[]>([])
const loading = ref(false)

const search = ref({
  nome: '',
  cognome: '',
  email: '',
  categoria: ''
})

const categorieDisponibili = ref(["Utente", "Amministratore", "SuperAmministratore"])

onMounted(async () => {
  loading.value = true
  try {
    const data = await $fetch<Utente[]>('/api/utenti')
    if (data) {
      utenti.value = data
    }
  } catch (error) {
    console.error('Error fetching utenti:', error)
  }
  loading.value = false
})

const utentiFiltrati = computed(() => {
  return utenti.value.filter(u => {
    return (
      (!search.value.nome || u.nome.toLowerCase().includes(search.value.nome.toLowerCase())) &&
      (!search.value.cognome || u.cognome.toLowerCase().includes(search.value.cognome.toLowerCase())) &&
      (!search.value.email || u.email.toLowerCase().includes(search.value.email.toLowerCase())) &&
      (!search.value.categoria || u.categoria === search.value.categoria)
    )
  })
})
</script>

<style></style>