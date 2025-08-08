<template>
  <div class="contenitore_main">
    <div class="flex flex-row items-center justify-between">
      <h1 class="title">Gestione Utenti</h1>
      <UButton v-if="user?.categoria !== 'Utente'" to="/utenti/nuovo" label="Nuovo" variant="solid" class="btn"
        icon="ion:add-circle-outline" />
    </div>

    <!-- <USeparator :ui="{ border: 'border-transparent', label: 'text-background-top' }" label="Filtri di ricerca" /> -->
    <p class="found">Filtri di ricerca</p>

    <div class="w-full xl:w-2/5 mx-auto flex flex-row items-center gap-x-5">
      <UInput v-model="search.email" placeholder="Email" autofocus class="flex-2/3">
        <template #trailing>
          <UButton v-if="search.email.length" icon="lucide:circle-x" variant="ghost" @click="search.email = ''"
            class="rounded-full p-0.5" />
        </template>
      </UInput>
    </div>
    <UCollapsible :default-open="filtriAttiviCheck()" class="w-full flex flex-col items-center justify-center"
      :ui="{ content: 'order-2 w-full grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4' }">
      <UButton trailing-icon="i-lucide-chevron-down" class="group order-1 mb-2.5"
        :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }" />
      <template #content>
        <!-- <UInput v-model="search.username" placeholder="Username" /> -->
        <USelect v-if="categorieDisponibili" v-model="search.categoria" :items="categorieDisponibili" multiple
          placeholder="Seleziona categoria" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" />
        <UInput v-model="search.societa" placeholder="Società">
          <template #trailing>
            <UButton v-if="search.societa.length" icon="lucide:circle-x" variant="ghost" @click="search.societa = ''"
              class="rounded-full p-0.5" />
          </template>
        </UInput>
        <UInput v-model="search.nome" placeholder="Nome">
          <template #trailing>
            <UButton v-if="search.nome.length" icon="lucide:circle-x" variant="ghost" @click="search.nome = ''"
              class="rounded-full p-0.5" />
          </template>
        </UInput>
        <UInput v-model="search.cognome" placeholder="Cognome">
          <template #trailing>
            <UButton v-if="search.cognome.length" icon="lucide:circle-x" variant="ghost" @click="search.cognome = ''"
              class="rounded-full p-0.5" />
          </template>
        </UInput>
      </template>
    </UCollapsible>


    <div v-if="loading" class="text-center">
      <NuxtImg src="/images/spinningball.gif" class="worker mx-auto" format="webp" />
    </div>

    <!-- <USeparator v-if="!loading" :ui="{ border: 'border-transparent', label: 'text-background-top' }"
      :label="`Utenti trovati: ${utentiFiltrati.length}`" /> -->
    <p class="found">{{ `Utenti trovati: ${utentiFiltrati.length}` }}</p>


    <div v-if="utentiFiltrati && utentiFiltrati.length" class="flex flex-col gap-y-4 lg:grid lg:grid-cols-2 lg:gap-8"
      :class="utentiFiltrati.length > 3 ? 'xl:grid-cols-4' : utentiFiltrati.length > 2 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'">
      <UCard v-for="utente in utentiFiltrati" :key="utente.username" variant="soft" :ui="{
        root: 'bg-background-top/90 divide-none rounded-xl border-px',
        header: 'relative p-1.5 sm:px-5 lg:py-4 flex flex-col items-start bg-background-top text-default rounded-t-xl',
        body: 'p-1.5 sm:px-5 lg:py-4 overflow-hidden grid grid-cols-12',
        footer: 'p-2 sm:px-5 lg:py-4'
      }">
        <template #header>
          <div class="flex flex-row items-center justify-start gap-1 max-w-full">
            <UTooltip :text="utente.categoria">
              <Icon size="16" name="lucide:user-round"
                :class="utente.categoria === 'Utente' ? 'text-default' : utente.categoria === 'Amministratore' ? 'text-warning' : 'text-success'" />
            </UTooltip>
            <UTooltip :text="utente.email">
              <p class="xl:text-lg font-semibold text-ellipsis line-clamp-1 max-w-full">{{ utente.email }}</p>
            </UTooltip>
          </div>
          <p class="text-xs xl:text-sm">{{ utente.nome }} {{ utente.cognome }}
          </p>
        </template>
        <template #default>
          <div class="col-span-8 flex flex-col gap-y-0.5">
            <p v-if="utente.nome" class="text-sm">
              Nome: <span class="font-semibold">{{ utente.nome }}</span></p>
            <p v-if="utente.cognome" class="text-sm">
              Cognome: <span class="font-semibold">{{ utente.cognome }}</span></p>
            <p v-if="utente.societa" class="text-sm">
              Società: <span class="font-semibold">{{ utente.societa }}</span></p>
            <p class="text-sm">
              Categoria: <span class="font-semibold">{{ categoriaLabels[utente.categoria] }}</span></p>
            <p class="text-sm">
              Responsabile: <span class="font-semibold">{{ utente.usernameresponsabile }}</span></p>
          </div>
          <div class="col-start-10 col-span-3 justify-self-end flex flex-col items-center gap-y-4">
            <ULink :to="`/utenti/${utente.username}`" class="cursor-pointer">
              <UBadge icon="lucide:pencil" size="lg" variant="solid" color="warning"
                class="bg-yellow-500 text-background-top" />
            </ULink>
            <ULink :to="`/utenti/${utente.username}/impianti`" class="cursor-pointer">
              <UBadge icon="lucide:network" size="lg" variant="solid" color="info"
                class=" bg-blue-400 text-background-top" />
            </ULink>
          </div>
        </template>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useFiltersStore } from '@/stores/filters'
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

enum categoria {
  Utente = 'Utente',
  Amministratore = 'SuperUtente',
  SuperAmministratore = 'SuperAmministratore'
}

const categoriaLabels: Record<string, string> = {
  Utente: 'Utente',
  Amministratore: 'SuperUtente',
  SuperAmministratore: 'SuperAmministratore'
}

const categorieDisponibili = ref([
  { label: 'Utente', value: 'Utente' },
  { label: 'SuperUtente', value: 'Amministratore' },
  { label: 'SuperAmministratore', value: 'SuperAmministratore' }
])

const filtriUtenti = useFiltersStore().utenti

const search = ref({
  email: ref(filtriUtenti.email),
  username: ref(filtriUtenti.username),
  nome: ref(filtriUtenti.nome),
  cognome: ref(filtriUtenti.cognome),
  societa: ref(filtriUtenti.societa),
  categoria: ref<string[]>(filtriUtenti.categoria ?? [])
})

watch(() => search.value.email, (val) => filtriUtenti.email = val)
watch(() => search.value.username, (val) => filtriUtenti.username = val)
watch(() => search.value.nome, (val) => filtriUtenti.nome = val)
watch(() => search.value.cognome, (val) => filtriUtenti.cognome = val)
watch(() => search.value.societa, (val) => filtriUtenti.societa = val)
watch(() => search.value.categoria, (val) => filtriUtenti.categoria = val)

const { start, finish } = useLoadingIndicator()
onMounted(async () => {
  start({ force: true })
  loading.value = true
  try {
    const data = await $fetch<Utente[]>('/api/remotegate/utenti')
    if (data) {
      utenti.value = data
    }
  } catch (error) {
    console.error('Error fetching utenti:', error)
  } finally {
    loading.value = false
    finish()
  }
})

const utentiFiltrati = computed(() => {
  return utenti.value.filter(u => {
    return (
      (!search.value.email || u.email.toLowerCase().includes(search.value.email.toLowerCase())) &&
      (!search.value.username || u.username.toLowerCase().includes(search.value.username.toLowerCase())) &&
      (!search.value.nome || u.nome.toLowerCase().includes(search.value.nome.toLowerCase())) &&
      (!search.value.cognome || u.cognome.toLowerCase().includes(search.value.cognome.toLowerCase())) &&
      (!search.value.societa || u.societa.toLowerCase().includes(search.value.societa.toLowerCase())) &&
      (!search.value.categoria.length || search.value.categoria.includes(u.categoria as categoria))
    )
  })
})

const filtriAttiviCheck = () => {
  if (filtriUtenti.categoria.length || filtriUtenti.societa.length || filtriUtenti.nome.length || filtriUtenti.cognome.length) return true
  else return false
}
</script>