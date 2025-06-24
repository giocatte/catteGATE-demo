<template>
  <div class="contenitore_main">
    <div class="flex flex-col w-fit">
      <NuxtLink to="/impianti" class="backLink">
        <Icon name="ion:arrow-back" />Torna agli impianti
      </NuxtLink>
      <h1 v-if="!loading" class="title">Impianto <span class="font-normal italic">{{ nomeImpianto }}</span></h1>
    </div>

    <div v-if="loading" class="text-center py-4">
      <img src="/images/spinningball.gif" class="worker mx-auto" alt="Caricamento..." />
    </div>

    <UAccordion v-else-if="$device.isMobile" :items="accordionItems" :unmount-on-hide="false" type="multiple">
      <template #body="{ item }">
        <!-- Utenti associati -->
        <template v-if="item.key === 'associati'">
          <UInput v-model="filtroAssociati" placeholder="Cerca utente associato..." class="mb-2 w-full xl:w-2/5"
            leading-icon="i-lucide-search" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
            <template v-if="filtroAssociati" #trailing>
              <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
                @click="filtroAssociati = ''" />
            </template>
          </UInput>
          <div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5 mt-2">
            <UCard
              v-for="utente in utentiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? utentiAssociatiFiltrati.length : 10)"
              :key="utente.id"
              :ui="{ root: 'border border-green-400 shadow-sm xl:min-w-3/5 xl:ml-8', body: 'p-1 xl:py-1.5 xl:px-2.5 flex items-center justify-between' }">
              <template #default>
                <p class="font-semibold text-base text-ellipsis line-clamp-1 max-w-full">
                  {{ utente.data?.nome }} {{ utente.data?.cognome }}
                  {{ (utente.data?.nome || utente.data?.cognome) ? '- ' : '' }}{{ utente.data?.email }}
                </p>
                <UButton icon="ion:close-circle-outline" color="error" variant="ghost" class="cursor-pointer"
                  @click="aggiornaAssociazioni(utente.id, false)" />
              </template>
            </UCard>
            <UButton v-if="utentiAssociatiFiltrati.length > 10" variant="solid" size="lg"
              class="max-w-44 col-span-2 mt-5 place-self-center btn"
              @click="mostraTuttiAssociati = !mostraTuttiAssociati">
              {{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
            </UButton>
          </div>
        </template>

        <!-- Utenti associabili -->
        <template v-else-if="item.key === 'associabili'">
          <UInput v-model="filtroAssociabili" placeholder="Cerca utente associabile..." class="mb-2 w-full xl:w-2/5"
            leading-icon="i-lucide-search" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
            <template v-if="filtroAssociabili" #trailing>
              <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
                @click="filtroAssociabili = ''" />
            </template>
          </UInput>
          <div class="flex flex-col lg:grid lg:grid-cols-2 gap-1.5 mt-2">
            <UCard
              v-for="utente in utentiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? utentiAssociabiliFiltrati.length : 10)"
              :key="utente.id"
              :ui="{ root: 'border border-blue-400 shadow-sm xl:min-w-3/5 xl:ml-8', body: 'p-1 xl:py-1.5 xl:px-2.5 flex items-center justify-between' }">
              <template #default>
                <p class="font-semibold text-base text-ellipsis line-clamp-1 max-w-full">
                  {{ utente.data?.nome }} {{ utente.data?.cognome }}
                  {{ (utente.data?.nome || utente.data?.cognome) ? '- ' : '' }}{{ utente.data?.email }}
                </p>
                <UButton icon="ion:add-circle-outline" color="success" variant="ghost" class="cursor-pointer"
                  @click="aggiornaAssociazioni(utente.id, true)" />
              </template>
            </UCard>
            <UButton v-if="utentiAssociabiliFiltrati.length > 10" variant="solid" size="lg"
              class="max-w-44 col-span-2 mt-5 place-self-center btn"
              @click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
              {{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
            </UButton>
          </div>
        </template>
      </template>
    </UAccordion>

    <div v-else-if="!$device.isMobile" class="relative flex flex-row gap-x-10 mt-10">
      <div class="w-full flex flex-col justify-start items-center">
        <p class="text-xl font-semibold pb-5 mx-auto">Utenti Associati</p>
        <UInput v-model="filtroAssociati" placeholder="Cerca utente associato..." class="mb-2 w-4/5"
          leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
          <template v-if="filtroAssociati" #trailing>
            <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x" @click="filtroAssociati = ''" />
          </template>
        </UInput>
        <div class="grid grid-cols-2 gap-2.5 mt-5">
          <UCard
            v-for="utente in utentiAssociatiFiltrati.slice(0, mostraTuttiAssociati ? utentiAssociatiFiltrati.length : 15)"
            :key="utente.id" :ui="{ body: 'py-1.5 px-2.5 flex items-center justify-between' }">
            <template #default>
              <p class="font-semibold text-base text-ellipsis line-clamp-1 max-w-full">
                {{ utente.data?.nome }} {{ utente.data?.cognome }}
                {{ (utente.data?.nome || utente.data?.cognome) ? '- ' : '' }}{{ utente.data?.email }}
              </p>
              <UButton icon="ion:close-circle-outline" color="error" variant="ghost" class="cursor-pointer"
                @click="aggiornaAssociazioni(utente.id, false)" />
            </template>
          </UCard>
          <UButton v-if="utentiAssociatiFiltrati.length > 15" variant="solid" size="lg"
            class="max-w-44 col-span-2 mt-5 place-self-center btn"
            @click="mostraTuttiAssociati = !mostraTuttiAssociati">
            {{ mostraTuttiAssociati ? 'Mostra meno' : 'Mostra tutti' }}
          </UButton>
        </div>
      </div>

      <div class="w-full flex flex-col justify-start items-center">
        <p class="text-xl font-semibold pb-5 mx-auto">Utenti Associabili</p>
        <UInput v-model="filtroAssociabili" placeholder="Cerca utente associabile..." class="mb-2 w-4/5"
          leading-icon="i-lucide-search" size="xl" :ui="{ trailing: 'pe-2', base: 'pl-10' }">
          <template v-if="filtroAssociabili" #trailing>
            <UButton color="neutral" variant="ghost" class="p-0" icon="lucide:circle-x"
              @click="filtroAssociabili = ''" />
          </template>
        </UInput>
        <div class="grid grid-cols-2 gap-2.5 mt-5">
          <UCard
            v-for="utente in utentiAssociabiliFiltrati.slice(0, mostraTuttiAssociabili ? utentiAssociabiliFiltrati.length : 15)"
            :key="utente.id" :ui="{ body: 'py-1.5 px-2.5 flex items-center justify-between' }">
            <template #default>
              <p class="font-semibold text-base text-ellipsis line-clamp-1 max-w-full">
                {{ utente.data?.nome }} {{ utente.data?.cognome }}
                {{ (utente.data?.nome || utente.data?.cognome) ? '- ' : '' }}{{ utente.data?.email }}
              </p>
              <UButton icon="ion:add-circle-outline" color="success" variant="ghost" class="cursor-pointer"
                @click="aggiornaAssociazioni(utente.id, true)" />
            </template>
          </UCard>
          <UButton v-if="utentiAssociabiliFiltrati.length > 15" variant="solid" size="lg"
            class="max-w-44 col-span-2 mt-5 place-self-center btn"
            @click="mostraTuttiAssociabili = !mostraTuttiAssociabili">
            {{ mostraTuttiAssociabili ? 'Mostra meno' : 'Mostra tutti' }}
          </UButton>
        </div>
      </div>
    </div>

  </div>
</template>
<script setup lang="ts">
import type { AccordionItem } from '@nuxt/ui'
import { useRoute } from 'vue-router'

const toast = useToast()
const route = useRoute()
const loading = ref(true)
const nomeImpianto = ref('')

const utentiAssociati = ref<any[]>([])
const utentiAssociabili = ref<any[]>([])

const mostraTuttiAssociati = ref(false)
const mostraTuttiAssociabili = ref(false)

const filtroAssociati = ref('')
const filtroAssociabili = ref('')

const accordionItems: AccordionItem[] = [
  { key: 'associati', label: 'Utenti associati', icon: 'ion:ios-link' },
  { key: 'associabili', label: 'Utenti associabili', icon: 'ion:color-wand-outline' }
]
const openPanels = ref('0')

const utentiAssociatiFiltrati = computed(() =>
  utentiAssociati.value.filter(u =>
    u.data?.nome?.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
    u.data?.cognome?.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
    u.data?.email.toLowerCase().includes(filtroAssociati.value.toLowerCase()) ||
    u.id.toLowerCase().includes(filtroAssociati.value.toLowerCase())
  )
)

const utentiAssociabiliFiltrati = computed(() =>
  utentiAssociabili.value.filter(u =>
    u.data?.nome?.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
    u.data?.cognome?.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
    u.data?.email.toLowerCase().includes(filtroAssociabili.value.toLowerCase()) ||
    u.id.toLowerCase().includes(filtroAssociabili.value.toLowerCase())
  )
)

onMounted(async () => {
  try {
    const url = route.params.url
    nomeImpianto.value = await $fetch(`/api/remotegate/impianti/${url}`).then((data: any) => data.nome)
    const { data: associati } = await useFetch(`/api/remotegate/impianti/${url}/utenti`, { params: { associati: true } })
    const { data: associabili } = await useFetch(`/api/remotegate/impianti/${url}/utenti`, { params: { associati: false } })

    if (Array.isArray(associati.value)) utentiAssociati.value = associati.value
    if (Array.isArray(associabili.value)) utentiAssociabili.value = associabili.value
  } finally {
    loading.value = false
  }
})

async function aggiornaAssociazioni(username: string, associare: boolean) {
  const url = route.params.url
  const body = associare ? { add: [username] } : { del: [username] }
  try {


    const data = await $fetch(`/api/remotegate/impianti/${url}/utenti`, {
      method: 'POST',
      body
    })

    if (data.success) {
      if (associare) {
        const utente = utentiAssociabili.value.find(u => u.id === username)
        if (utente) {
          utentiAssociati.value.push(utente)
          utentiAssociabili.value = utentiAssociabili.value.filter(u => u.id !== username)
          toast.add({ title: 'Associazione riuscita', description: `Utente associato a '${url}'`, color: 'success' })
        }
      } else {
        const utente = utentiAssociati.value.find(u => u.id === username)
        if (utente) {
          utentiAssociabili.value.push(utente)
          utentiAssociati.value = utentiAssociati.value.filter(u => u.id !== username)
          toast.add({ title: 'Dissociazione riuscita', description: `Utente dissociato da '${url}'`, color: 'success' })
        }
      }
    } else {
      // toast.add({ title: 'Operazione fallita', description: `Errore nell'operazione di ${associare ? 'associazione' : 'dissociazione'} utente: ${error.value?.message}`, color: 'error' })
    }
  } catch (error: any) {
    toast.add({ title: 'Operazione fallita', description: `Errore nell'operazione di ${associare ? 'associazione' : 'dissociazione'} utente: ${error.value?.message}`, color: 'error' })
  }
}
</script>