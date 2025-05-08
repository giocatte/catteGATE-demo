<template>
  <div class="contenitore_main">
    <div class="flex flex-row justify-between items-center">
      <!-- <UButton label="toastME" @click="showToast" color="primary" variant="outline" size="xl" /> -->
      <div class="flex flex-col w-fit">
        <NuxtLink to="/" class="text-lg text-gray-200 hover:text-gray-400 flex items-center justify-start">
          <Icon name="ion:arrow-back" />
          <p class="w-fit text-sm">Torna alla Home</p>
        </NuxtLink>
        <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Gestione Impianti</h1>
      </div>
      <UButton v-if="user?.categoria !== 'Utente'" to="/impianti/nuovo" label="Nuovo" color="primary" variant="outline"
        icon="ion:add-circle-outline" />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <UInput v-model="filtro" placeholder="Nome o URL" highlight autofocus />
      <USelectMenu v-model="selectedTipo" :items="autocomplete.tipoimpianto" multiple
        placeholder="Seleziona tipo impianto" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" />
      <template v-if="user.categoria !== 'Utente'">
        <USelectMenu v-model="selectedCliente" :items="autocomplete.cliente" multiple placeholder="Seleziona cliente"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" />
        <USelectMenu v-model="selectedCommessa" :items="autocomplete.commessa" multiple placeholder="Seleziona commessa"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" />
        <USelectMenu v-model="selectedStato" :items="autocomplete.stato" multiple placeholder="Seleziona stato"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" />
      </template>
    </div>

    <div v-if="loading" class="text-center">
      <img src="/images/spinningball.gif" class="worker mx-auto" />
    </div>

    <USeparator v-if="!loading" :label="`Impianti trovati: ${impianti.length}`" color="info" />
    <div v-if="impianti && impianti.length" class="flex flex-col gap-y-3">
      <UCard v-for="impianto in impianti" :key="impianto.url" variant="soft" :ui="{
        root: 'rounded-md border border-info shadow-sm',
        header: 'p-2 sm:px-4 flex items-center justify-between bg-primary text-info-600 rounded-t-sm',
        body: 'p-2 sm:px-4 flex flex-col gap-y-3',
        footer: 'p-2 sm:px-4'
      }">
        <template #header>
          <b class="text-lg">{{ impianto.nome }}</b>
          <span class="text-sm">
            <Icon v-if="impianto.scheme === 'https'" name="ion:lock-closed-outline"></Icon>
            {{ impianto.url }}.remotegate.it
          </span>
        </template>

        <template #default>
          <div class="max-w-full flex flex-row flex-nowrap justify-between">
            <span class="tag tipoimpianto">{{ impianto.tipoimpianto }}</span>
            <span v-if="user.categoria !== 'Utente'" class="tag commessa">{{ impianto.commessa }}</span>
            <span v-if="user.categoria !== 'Utente'" class="tag cliente">{{ impianto.cliente }}</span>
            <span v-if="impianto.scadenzaimpianto" class="tag scadenzaimpianto">
              Scadenza: {{ new Date(impianto.scadenzaimpianto).toLocaleDateString() }}
            </span>
            <span v-if="user.categoria !== 'Utente'" class="tag stato">{{ impianto.stato }}</span>
          </div>
          <div class="max-w-full flex flex-row self-end gap-x-2">
            <NuxtLink v-if="user.categoria !== 'Utente'" :to="`/impianti/${impianto.url}`"
              class="bg-green-700 rounded-md px-2 py-1 flex items-center justify-center cursor-pointer">
              <Icon name="ion:edit" size="22"></Icon>
            </NuxtLink>
            <NuxtLink v-if="user.categoria !== 'Utente'" :to="`/impianti/${impianto.url}/utenti`"
              class="bg-green-700 rounded-md px-2 p-1 flex items-center justify-center cursor-pointer">
              <Icon name="ion:people" size="22"></Icon>
            </NuxtLink>
            <NuxtLink :to="`${impianto.url}${impianto.percorsoiniziale}`" target="_blank"
              class="bg-green-700 rounded-md px-2 p-1 flex items-center justify-center cursor-pointer"
              title="Modifica Impianto">
              <Icon name="ion:open-outline" size="22"></Icon>
            </NuxtLink>
          </div>
        </template>

        <template #footer>
          mobilerouter section: TODO
        </template>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
const toast = useToast()

function showToast() {
  toast.add({
    title: 'Success',
    description: 'Your action was completed successfully.',
    color: 'success'
  })
}

import { NuxtLink, UInput, USelectMenu } from '#components'
import { useUserStore } from '@/stores/user'
import { ref, watch, onMounted } from 'vue'

const user = useUserStore()
user.loadFromStorage()

const filtro = ref('')
const tipoImpianto = ref('')
const cliente = ref('')
const commessa = ref('')
const stato = ref('')

interface Impianto {
  nome: string
  url: string
  tipoimpianto: string
  commessa?: string
  cliente?: string
  scadenzaimpianto?: string
  stato?: string
  scheme?: string
  percorsoiniziale?: string
}

const impianti = ref<Impianto[]>([])
const loading = ref(false)

onMounted(() => {
  user.loadFromStorage()
  fetchImpianti()
  fetchAutocomplete()
})

const selectedTipo = ref<string[]>([])
const selectedCliente = ref<string[]>([])
const selectedCommessa = ref<string[]>([])
const selectedStato = ref<string[]>([])

const autocomplete = ref<{
  tipoimpianto: string[], cliente: string[], commessa: string[], stato: string[]
}>({
  tipoimpianto: [], cliente: [], commessa: [], stato: []
}
)

watch([filtro, tipoImpianto, cliente, commessa, stato, selectedTipo, selectedCliente, selectedCommessa, selectedStato], fetchImpianti)

async function fetchImpianti() {
  loading.value = true;
  try {
    const data = await $fetch('/api/impianti', {
      params: {
        filtro: filtro.value,
        tipoimpianto: selectedTipo.value,
        cliente: selectedCliente.value,
        commessa: selectedCommessa.value,
        stato: selectedStato.value,
      },
    });

    if (Array.isArray(data)) {
      impianti.value = data;
    }
  } catch (error) {
    console.error('Error fetching impianti:', error);
  } finally {
    loading.value = false;
  }
}


async function fetchAutocomplete() {
  try {
    const data = await $fetch('/api/impianti/autocomplete');

    if (data) {
      autocomplete.value = {
        // nome: data.nome || [],
        tipoimpianto: data.tipoimpianto || [],
        cliente: data.cliente || [],
        commessa: data.commessa || [],
        stato: data.stato || [],
      };
    }
  } catch (error) {
    console.error('Error fetching autocomplete data:', error);
  }
}
</script>