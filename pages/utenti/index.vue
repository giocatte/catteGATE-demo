<template>
  <div class="contenitore_main">
    <div class="flex flex-row items-center justify-evenly lg:justify-between">
      <h1 class="text-2xl text-green-600 font-bold text-center">Gestione Utenti</h1>
      <UButton v-if="user?.categoria !== 'Utente'" to="/utenti/nuovo" label="Nuovo" color="primary" variant="outline"
        icon="ion:add-circle-outline" />
    </div>
    <USeparator color="info" label="Filtri di ricerca" />

    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      <UInput v-model="search.email" placeholder="Email" autofocus />
      <UInput v-model="search.username" placeholder="Username" />
      <USelect v-if="categorieDisponibili" v-model="search.categoria" :items="categorieDisponibili" multiple
        placeholder="Seleziona categoria" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" />
      <UInput v-model="search.societa" placeholder="Società" />
      <UInput v-model="search.nome" placeholder="Nome" />
      <UInput v-model="search.cognome" placeholder="Cognome" />
    </div>

    <div v-if="loading" class="text-center">
      <img src="/images/spinningball.gif" class="worker mx-auto" />
    </div>

    <USeparator v-if="!loading" :label="`Utenti trovati: ${utentiFiltrati.length}`" color="info" />
    <div v-if="utentiFiltrati && utentiFiltrati.length"
      class="flex flex-col gap-y-3 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-x-2.5">
      <UCard v-for="utente in utentiFiltrati" :key="utente.username" variant="soft" :ui="{
        root: 'rounded-md',
        header: 'p-1.5 sm:px-4 flex items-center justify-between bg-accented text-default rounded-t-sm',
        body: 'p-1.5 sm:px-4 overflow-hidden grid grid-cols-10',
        footer: 'p-2 sm:px-4'
      }">
        <template #header>
          <b class="text-md xl:text-lg">{{ utente.email }}</b>
          <!-- <UBadge :color="utente.valido ? 'neutral' : 'error'" variant="subtle">
            <b>{{ utente.valido ? 'Valido' : 'Non Valido' }}</b>
          </UBadge> -->
        </template>
        <template #default>
          <div class="col-span-8 flex flex-col gap-y-1">
            <!-- <UBadge color="neutral" variant="outline">
              Username: <b>{{ utente.username }}</b></UBadge> -->
            <UBadge v-if="utente.nome" color="neutral" variant="outline">
              Nome: <b>{{ utente.nome }}</b></UBadge>
            <UBadge v-if="utente.cognome" color="neutral" variant="outline">
              Cognome: <b>{{ utente.cognome }}</b></UBadge>
            <UBadge v-if="utente.societa" color="neutral" variant="outline">
              Società: <b>{{ utente.societa }}</b></UBadge>
            <UBadge color="neutral" variant="outline">
              Categoria: <b>{{ utente.categoria }}</b></UBadge>
            <UBadge color="neutral" variant="outline">
              Responsabile: <b>{{ utente.usernameresponsabile }}</b></UBadge>
          </div>
          <div class="col-start-10 flex flex-col justify-evenly">
            <ULink :to="`/utenti/${utente.username}/impianti`" class="cursor-pointer">
              <UBadge icon="lucide:network" color="info" variant="soft" size="lg" />
            </ULink>
            <ULink :to="`/utenti/${utente.username}`" class="cursor-pointer">
              <UBadge icon="ion:edit" color="success" variant="soft" size="lg" />
            </ULink>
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
  usernameresponsabile: string,
  nome: string
  cognome: string
  email: string
  societa: string
  categoria: string
  valido: boolean
}

const utenti = ref<Utente[]>([])
const loading = ref(false)

const search = ref({
  email: '',
  username: '',
  nome: '',
  cognome: '',
  societa: '',
  categoria: [] as string[]
})

const categorieDisponibili = ref(["Utente", "Amministratore", "SuperAmministratore"])

onMounted(async () => {
  loading.value = true
  try {
    const data = await $fetch<Utente[]>('/api/remotegate/utenti')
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
      (!search.value.email || u.email.toLowerCase().includes(search.value.email.toLowerCase())) &&
      (!search.value.username || u.username.toLowerCase().includes(search.value.username.toLowerCase())) &&
      (!search.value.nome || u.nome.toLowerCase().includes(search.value.nome.toLowerCase())) &&
      (!search.value.cognome || u.cognome.toLowerCase().includes(search.value.cognome.toLowerCase())) &&
      (!search.value.societa || u.societa.toLowerCase().includes(search.value.societa.toLowerCase())) &&
      (!search.value.categoria.length || search.value.categoria.includes(u.categoria))
    )
  })
})
</script>

<style></style>