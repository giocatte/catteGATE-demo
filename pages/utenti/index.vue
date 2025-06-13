<template>
  <div class="contenitore_main">
    <div class="flex flex-row items-center justify-between">
      <h1 class="title">Gestione Utenti</h1>
      <UButton v-if="user?.categoria !== 'Utente'" to="/utenti/nuovo" label="Nuovo" variant="solid" class="btn"
        icon="ion:add-circle-outline" />
    </div>
    <USeparator :ui="{ border: 'border-black' }" label="Filtri di ricerca" class="text-default" />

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

    <USeparator v-if="!loading" :ui="{ border: 'border-black' }" :label="`Utenti trovati: ${utentiFiltrati.length}`" />
    <div v-if="utentiFiltrati && utentiFiltrati.length"
      class="flex flex-col gap-y-4 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-8">
      <UCard v-for="utente in utentiFiltrati" :key="utente.username" variant="soft"
        :ui="{
          root: 'rounded-xl border-px',
          header: 'p-1.5 sm:px-8 lg:py-4 flex flex-col items-start bg-background-top text-default rounded-t-xl',
          body: 'p-1.5 sm:px-8 lg:py-4 overflow-hidden grid grid-cols-12',
          footer: 'p-2 sm:px-8 lg:py-4'
        }">
        <template #header>
          <UTooltip :text="utente.email">
            <p class="text-md xl:text-lg font-bold text-ellipsis line-clamp-1">{{ utente.email }}</p>
          </UTooltip>
          <p class="text-xs xl:text-sm">{{ utente.nome }} {{ utente.cognome }}
          </p>
        </template>
        <template #default>
          <div class="col-span-8 flex flex-col gap-y-0.5">
            <!-- <UBadge color="neutral" variant="outline">
              Username: <b>{{ utente.username }}</b></UBadge> -->
            <p v-if="utente.nome" class="text-sm">
              Nome: <span class="font-semibold">{{ utente.nome }}</span></p>
            <p v-if="utente.cognome" class="text-sm">
              Cognome: <span class="font-semibold">{{ utente.cognome }}</span></p>
            <p v-if="utente.societa" class="text-sm">
              Società: <span class="font-semibold">{{ utente.societa }}</span></p>
            <p class="text-sm">
              Categoria: <span class="font-semibold">{{ utente.categoria }}</span></p>
            <p class="text-sm">
              Responsabile: <span class="font-semibold">{{ utente.usernameresponsabile }}</span></p>
          </div>
          <div class="col-start-10 col-span-3 justify-self-end flex flex-col items-center gap-y-4">
            <ULink :to="`/utenti/${utente.username}`" class="cursor-pointer">
              <UBadge icon="lucide:pencil" size="lg" variant="soft" color="warning" class="bg-background-top text-warning"  />
            </ULink>
            <ULink :to="`/utenti/${utente.username}/impianti`" class="cursor-pointer">
              <UBadge icon="lucide:network" size="lg" variant="soft" color="info" class="bg-background-top text-info"  />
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