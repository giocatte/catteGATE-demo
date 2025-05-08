<template>
  <div class="contenitore_main">
    <div class="flex flex-row justify-between items-center">
      <div class="flex flex-col w-fit">
        <NuxtLink to="/" class="text-lg text-gray-200 hover:text-gray-400 flex items-center justify-start">
          <Icon name="ion:arrow-back" />
          <p class="w-fit text-sm">Torna alla Home</p>
        </NuxtLink>
        <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Gestione Utenti</h1>
      </div>
      <UButton v-if="user?.categoria !== 'Utente'" to="/utenti/nuovo" label="Nuovo" color="primary" variant="outline"
        icon="ion:add-circle-outline" />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <UInput v-model="search.nome" placeholder="Nome" highlight autofocus />
      <UInput v-model="search.cognome" placeholder="Cognome" />
      <UInput v-model="search.email" placeholder="Email" />
      <USelect v-if="categorieDisponibili" v-model="search.categoria" :items="categorieDisponibili" multiple
        placeholder="Seleziona categoria" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" />
    </div>

    <div v-if="loading" class="text-center">
      <img src="/images/spinningball.gif" class="worker mx-auto" />
    </div>

    <USeparator v-if="!loading" :label="`Impianti trovati: ${utentiFiltrati.length}`" color="info" />
    <div v-if="utentiFiltrati && utentiFiltrati.length" class="flex flex-col gap-y-3">
      <UCard v-for="utente in utentiFiltrati" :key="utente.username" variant="soft" :ui="{
        root: 'rounded-md border border-info shadow-sm',
        header: 'p-2 sm:px-4 flex items-center justify-between bg-secondary text-warning-600 rounded-t-sm',
        body: 'p-2 sm:px-4 flex flex-row items-end justify-between',
        footer: 'p-2 sm:px-4'
      }">
        <template #header>
          <p class="font-semibold">{{ utente.nome }} {{ utente.cognome }}</p>
          <div class="flex gap-x-2">
            <USeparator orientation="vertical" size="md" class="h-6" />
            <NuxtLink :to="`/utenti/${utente.username}/impianti`" class="flex items-center">
              <Icon name="ion:network" size="22" class="text-blue-400"></Icon>
            </NuxtLink>
            <NuxtLink :to="`/utenti/${utente.username}`" class="flex items-center">
              <Icon name="ion:edit" size="22" class="text-green-400"></Icon>
            </NuxtLink>
          </div>
        </template>
        <template #default>
          <div>
            <p>Email: {{ utente.email }}</p>
            <p>Categoria: {{ utente.categoria }}</p>
            <p>Username: {{ utente.username }}</p>
            <p>Valido: {{ utente.valido ? 'Sì' : 'No' }}</p>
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
  categoria: [] as string[]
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
      (!search.value.categoria.length || search.value.categoria.includes(u.categoria))
    )
  })
})
</script>

<style></style>