<template>
  <div class="contenitore_main p-4 flex flex-col gap-y-4">
    <div class="flex justify-between mb-6">
      <NuxtLink to="/" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
        <Icon name="ion:arrow-back" />
        Torna alla Home
      </NuxtLink>
      <h1 class="text-xl font-bold">Gestione Impianti</h1>
      <NuxtLink v-if="user?.categoria !== 'Utente'" to="/impianti/nuovo" class="button flex items-center w-fit">
        <Icon name="ion:add-circle-outline" size="24"></Icon>Nuovo Impianto
      </NuxtLink>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
      <input v-model="filtro" class="filterBox" placeholder="Nome o URL" />
      <!-- Tipo Impianto -->
      <select multiple v-model="selectedTipo" class="filterBox">
        <option v-for="tipo in autocomplete.tipoimpianto" :key="tipo" :value="tipo">
          {{ tipo }}
        </option>
      </select>
      <template v-if="user.categoria !== 'Utente'">
        <select multiple v-model="selectedCliente" class="filterBox">
          <option v-for="c in autocomplete.cliente" :key="c" :value="c">{{ c }}</option>
        </select>

        <select multiple v-model="selectedCommessa" class="filterBox">
          <option v-for="c in autocomplete.commessa" :key="c" :value="c">{{ c }}</option>
        </select>

        <select multiple v-model="selectedStato" class="filterBox">
          <option v-for="s in autocomplete.stato" :key="s" :value="s">{{ s }}</option>
        </select>
      </template>
    </div>

    <div v-if="loading" class="text-center">
      <img src="/images/spinningball.gif" class="worker mx-auto" />
    </div>


    <UCard v-if="impianti && impianti.length" v-for="impianto in impianti" :key="impianto.url" variant="soft" :ui="{
      root: 'rounded-md bg-blue-800',
      header: 'p-2 sm:px-4 flex items-center justify-between',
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
          <!-- <a :href="`grant?url=https://${impianto.url}.remotegate.it${impianto.percorsoiniziale}`" target="_blank"
            class="bg-green-700 rounded-md px-2 p-1 flex items-center justify-center">
            <Icon name="ion:open-outline" size="22"></Icon>
          </a> -->
          <a :href="`${impianto.url}${impianto.percorsoiniziale}`" target="_blank"
            class="bg-green-700 rounded-md px-2 p-1 flex items-center justify-center cursor-pointer"
            title="Modifica Impianto">
            <Icon name="ion:open-outline" size="22"></Icon>
          </a>
        </div>
      </template>

      <template #footer>
        mobilerouter section: TODO
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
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

watch([filtro, tipoImpianto, cliente, commessa, stato], fetchImpianti)

const selectedTipo = ref<string[]>([])
const selectedCliente = ref<string[]>([])
const selectedCommessa = ref<string[]>([])
const selectedStato = ref<string[]>([])

const autocomplete = ref<{
  tipoimpianto: string[],
  cliente: string[],
  commessa: string[],
  stato: string[]
}>({
  tipoimpianto: [],
  cliente: [],
  commessa: [],
  stato: []
})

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

<style scoped></style>