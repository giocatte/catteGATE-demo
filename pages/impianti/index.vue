<template>
  <div class="relative contenitore_main">
    <div class="flex flex-row items-center justify-evenly lg:justify-between">
      <h1 class="text-2xl text-green-600 font-bold text-center">Gestione Impianti</h1>
      <UButton v-if="user?.categoria !== 'Utente'" to="/impianti/nuovo" label="Nuovo" color="primary" variant="outline"
        icon="ion:add-circle-outline" />
    </div>
    <USeparator color="info" label="Filtri di ricerca" />

    <div class="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
      <UInput v-model="filtro" placeholder="Nome o URL" autofocus />
      <USelectMenu v-model="selectedTipo" :items="autocomplete.tipoimpianto" multiple
        placeholder="Seleziona tipo impianto" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
        :ui="{ input: 'pl-7' }" />
      <template v-if="user.isAdmin">
        <USelectMenu v-model="selectedCliente" :items="autocomplete.cliente" multiple placeholder="Seleziona cliente"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
        <USelectMenu v-model="selectedCommessa" :items="autocomplete.commessa" multiple placeholder="Seleziona commessa"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
        <USelect v-model="selectedStato" :items="autocomplete.stato" multiple placeholder="Seleziona stato" />
      </template>
    </div>

    <div v-if="loading" class="text-center">
      <img src="/images/spinningball.gif" class="worker mx-auto" />
    </div>

    <USeparator v-if="!loading" :label="`Impianti trovati: ${impianti.length}`" color="info" />
    <div v-if="impianti && impianti.length"
      class="flex flex-col gap-y-3 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-x-2.5">
      <UCard v-for="impianto in impianti" :key="impianto.url" variant="soft" :ui="{
        root: 'rounded-md',
        header: 'p-1.5 sm:px-4 flex flex-col items-start bg-accented text-default rounded-t-sm',
        body: 'p-1.5 sm:px-4 overflow-hidden grid grid-cols-10',
        footer: 'p-2 sm:px-4'
      }">
        <template #header>
          <UTooltip :text="impianto.nome">
            <p class="text-md xl:text-lg font-bold text-ellipsis line-clamp-1">{{ impianto.nome }}</p>
          </UTooltip>
          <p class="text-xs xl:text-sm">
            <Icon v-if="impianto.scheme === 'https'" name="ion:lock-closed-outline"></Icon>
            {{ impianto.url }}.remotegate.it
          </p>
        </template>

        <template #default>
          <div class="col-span-9 flex flex-col gap-y-1">
            <UBadge v-if="user.isAdmin" color="neutral" variant="outline">
              Stato: <b v-if="impianto.stato">{{ impianto.stato }}</b></UBadge>
            <UBadge v-if="user.isAdmin" color="neutral" variant="outline">
              Cliente: <b v-if="impianto.cliente">{{ impianto.cliente }}</b></UBadge>
            <UBadge color="neutral" variant="outline">
              Scadenza: <b v-if="impianto.scadenzaimpianto">{{ new DateFormatter('it-IT').format(new
                Date(impianto.scadenzaimpianto)) }}</b></UBadge>
            <UBadge v-if="user.isAdmin" color="neutral" variant="outline">
              Commessa: <b v-if="impianto.commessa">{{ impianto.commessa }}</b></UBadge>
            <UBadge v-if="user.isAdmin" color="neutral" variant="outline">
              Tipo Impianto: <b v-if="impianto.tipoimpianto">{{ impianto.tipoimpianto }}</b></UBadge>
          </div>
          <div class="col-start-11 flex flex-col justify-evenly">
            <ULink v-if="user.isAdmin" :to="`/impianti/${impianto.url}`" class="cursor-pointer">
              <UBadge icon="ion:edit" color="success" variant="soft" size="lg" />
            </ULink>
            <ULink v-if="user.isAdmin" :to="`/impianti/${impianto.url}/utenti`" class="cursor-pointer">
              <UBadge icon="ion:people" color="info" variant="soft" size="lg" />
            </ULink>
            <a :href="`/api/remotegate/impianti/${impianto.url}/grantUrl?url=${impianto.scheme}://${impianto.url}.remotegate.it${impianto.percorsoiniziale}`"
              target="_blank" external class="cursor-pointer">
              <UBadge icon="ion:open-outline" color="success" variant="soft" size="lg" />
            </a>

            <!-- <UButton @click="accediAImpianto(impianto.url)" target="_blank" external class="cursor-pointer">
              <UBadge icon="ion:open-outline" color="success" variant="soft" size="lg" />
            </UButton> -->
          </div>
        </template>

        <template #footer v-if="user.isSuperAdmin && (impianto.router?.ip_vpn || impianto.router?.inizio_collegamento)">
          <div class="flex flex-row items-center justify-evenly gap-x-2">
            <!-- <p class="text-md" v-if="impianto.router?.maclaninterna">Lan Mac: <b>{{ impianto.router.maclaninterna }}</b>
            </p> -->
            <p class="text-md" v-if="impianto.router?.ip_vpn">IP LAN: <b>{{ impianto.router.ip_vpn }}</b></p>
            <p class="text-sm" v-if="impianto.router?.inizio_collegamento">
              Inizio collegamento: {{ new DateFormatter('it-IT').format(new Date(impianto.router.inizio_collegamento))
              }}
            </p>
            <!-- <p class="text-sm">{{ impianto.router?.stato }}</p>
            <p class="text-sm">{{ impianto.router?.modello }}</p> -->
          </div>
        </template>
      </UCard>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

import { UInput, USelectMenu } from '#components'
import { useUserStore } from '@/stores/user'
import { ref, watch, onMounted } from 'vue'
import { DateFormatter, Time } from '@internationalized/date'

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
  router?: {
    seriale?: string
    maclaninterna?: string
    stato?: string
    modello?: string
    indirizzolan?: string
    ip_vpn?: string,
    inizio_collegamento?: string
  }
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
})

watch(
  [filtro, tipoImpianto, cliente, commessa, stato, selectedTipo, selectedCliente, selectedCommessa, selectedStato],
  () => {
    fetchImpianti();
    fetchAutocomplete();
  }
)

async function fetchImpianti() {
  loading.value = true;
  try {
    const data = await $fetch('/api/remotegate/impianti', {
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
      user.isSuperAdmin ? getMobileRouters() : null
    }
  } catch (error) {
    console.error('Error fetching impianti:', error);
  } finally {
    loading.value = false;
  }
}


async function fetchAutocomplete() {
  try {
    const data: {
      tipoimpianto?: string[],
      cliente?: string[],
      commessa?: string[],
      stato?: string[]
    } = await $fetch('/api/remotegate/impianti/autocomplete');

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


async function getMobileRouters() {
  return impianti.value.map(async (impianto: Impianto) => {
    if (!impianto.router) {
      impianto.router = {};
    }
    const router = await $fetch('/api/mobilerouter/dispositivi', {
      params: {
        maclani: impianto.url
      }
    })
    impianto.router = router.data[0] ? router.data[0] : {}
    console.log("impianto.router:", impianto.router)
  })
}

const accediAImpianto = async (url: string) => {
  const res = await fetch(`/api/remotegate/impianti/grantUrl?url=${encodeURIComponent(url)}`, {
    credentials: 'include',
  })

  const html = await res.text()
  // La risposta è HTML con uno script che fa il redirect
  document.write(html) // forza il redirect come faceva il servlet legacy
}

</script>