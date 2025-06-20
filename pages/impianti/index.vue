<template>
  <div class="contenitore_main">
    <div class="flex flex-row items-center justify-between">
      <h1 class="title">Gestione Impianti</h1>
      <UButton v-if="user.isSuperAdmin" to="/impianti/nuovo" label="Nuovo" icon="ion:add-circle-outline" variant="solid"
        class="btn" />
    </div>

    <!-- <USeparator :ui="{ border: 'border-transparent', label: 'text-background-top' }" label="Filtri di ricerca" /> -->
    <p class="found">Filtri di ricerca</p>

    <div class="mx-auto flex flex-row items-center gap-x-5" :class="user.isAdmin ? 'xl:w-3/5' : 'xl:w-4/5'">
      <UInput v-model="filtroNomeUrl" placeholder="Nome o URL" autofocus
        :class="user.isAdmin ? 'flex-2/3' : 'flex-1/3'" />
      <USelect placeholder="Stato connessione" :items="onlineStatusOptions" v-model="filtroOnline" color="neutral"
        class="flex-1/3">
        <template #content-top>
          <p class="w-full text-center text-sm">Stato connessione:</p>
        </template>
      </USelect>
      <USelectMenu v-if="user.isUtente" v-model="selectedTipo" :items="autocomplete.tipoimpianto" multiple
        placeholder="Seleziona tipo impianto" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
        class="flex-1/3" :ui="{ input: 'pl-7' }" />
    </div>

    <UCollapsible v-if="user.isAdmin" class="w-full flex flex-col items-center justify-center"
      :ui="{ content: 'order-2 w-full grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4' }">
      <UButton icon="i-lucide-chevron-down" class="order-1 mb-2.5 p-0 text-white" size="xl" variant="ghost" />
      <template #content>
        <USelectMenu v-model="selectedTipo" :items="autocomplete.tipoimpianto" multiple
          placeholder="Seleziona tipo impianto" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
          :ui="{ input: 'pl-7' }" />
        <USelectMenu v-model="selectedCliente" :items="autocomplete.cliente" multiple placeholder="Seleziona cliente"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
        <USelectMenu v-model="selectedCommessa" :items="autocomplete.commessa" multiple placeholder="Seleziona commessa"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }" :ui="{ input: 'pl-7' }" />
        <USelect v-model="selectedStato" :items="autocomplete.stato" multiple placeholder="Seleziona stato" />
      </template>
    </UCollapsible>

    <div v-if="loading" class="text-center">
      <img src="/images/spinningball.gif" class="worker mx-auto" />
    </div>

    <p class="found mb-10">{{ `Impianti trovati: ${currentImpianti.length}` }}
    </p>

    <div v-if="currentImpianti && currentImpianti.length" class="flex flex-col gap-y-4 lg:grid lg:grid-cols-2 lg:gap-8"
      :class="currentImpianti.length > 3 ? 'xl:grid-cols-4' : currentImpianti.length > 2 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'">
      <UCard v-for="impianto in currentImpianti" :key="impianto.url" variant="soft" :ui="{
        root: 'bg-background-top/90 divide-none rounded-xl border-px',
        header: 'relative p-1.5 sm:px-8 lg:py-4 flex flex-col items-start bg-background-top text-default rounded-t-xl',
        body: 'p-1.5 sm:px-8 lg:py-4 overflow-hidden grid grid-cols-12',
        footer: 'p-2 sm:px-8 lg:py-4'
      }">
        <template #header>
          <UTooltip text="Stato connessione">
            <div class="absolute top-2 right-2 rounded-full size-6"
              :class="impianto.router?.ip_vpn ? 'bg-[#3dbc15]' : 'bg-gray-500'" />
          </UTooltip>
          <!-- :class="impianto.router?.ip_vpn ? 'bg-[#3dbc15] shadow-[0_0_10px_1px_#3dbc15]' : 'bg-gray-600 shadow-[0_0_10px_1px_#4a5565]'" /> -->
          <UTooltip :text="impianto.nome">
            <p class="text-md xl:text-lg font-bold text-ellipsis line-clamp-1 max-w-full">{{ impianto.nome }}</p>
          </UTooltip>
          <p class="text-xs xl:text-sm">
            <Icon v-if="impianto.scheme === 'https'" name="ion:lock-closed-outline"></Icon>
            {{ impianto.url }}.remotegate.it
          </p>
        </template>

        <template #default>
          <div class="col-span-8 flex flex-col gap-y-0.5 justify-evenly">
            <p v-if="user.isAdmin" class="text-sm">
              Contratto:<span v-if="impianto.stato"
                class="font-semibold px-1.5 py-0.5 border-[1px] border-transparent rounded-md"
                :class="getStatoClass(impianto.stato)">
                {{ impianto.stato }}
              </span>
            </p>
            <p class="text-sm">Scadenza: <span class="font-semibold" v-if="impianto.scadenzaimpianto">{{ new
              DateFormatter('it-IT').format(new Date(impianto.scadenzaimpianto)) }}</span></p>
            <p v-if="user.isAdmin" class="text-sm">
              Cliente: <span class="font-semibold" v-if="impianto.cliente">{{ impianto.cliente }}</span></p>
            <p v-if="user.isAdmin" class="text-sm">
              Commessa: <span class="font-semibold" v-if="impianto.commessa">{{ impianto.commessa }}</span></p>
            <p class="text-sm">
              <img v-if="impianto.tipoimpianto" :src="getImgTipoImpianto(impianto.tipoimpianto)"
                :alt="`Immagine ${impianto.tipoimpianto}`" class="inline-block">
              <!-- <span class="font-semibold" v-if="impianto.tipoimpianto">{{ impianto.tipoimpianto }}</span> -->
            </p>
          </div>
          <div class="col-start-10 col-span-3 justify-self-end flex flex-col items-center gap-y-4">
            <a v-if="impianto.url && config" target="_blank" external class="cursor-pointer"
              :href="`/api/remotegate/grantUrl?url=${impianto.scheme}://${impianto.url}.remotegate.it${impianto.percorsoiniziale}`">
              <UBadge icon="lucide:arrow-up-right" variant="solid"
                class="size-16 rounded-lg p-2 bg-background text-background-top"
                :ui="{ leadingIcon: 'w-full h-full' }" />
            </a>
            <div class="flex flex-row gap-x-2 items-center justify-center">
              <ULink v-if="user.isSuperAdmin" :to="`/impianti/${impianto.url}`" class="cursor-pointer">
                <UBadge icon="lucide:pencil" size="lg" variant="solid" color="warning"
                  class="bg-yellow-500 text-background-top" />
              </ULink>
              <ULink v-if="user.isSuperAdmin" :to="`/impianti/${impianto.url}/utenti`" class="cursor-pointer">
                <UBadge icon="lucide:users-round" size="lg" variant="solid" color="info"
                  class=" bg-blue-400 text-background-top" />
              </ULink>
            </div>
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
import { DateFormatter } from '@internationalized/date'
import { useFiltersStore } from '@/stores/filters'

const user = useUserStore()
const config = useRuntimeConfig()

const filtro = ref('')
const tipoImpianto = ref('')
const cliente = ref('')
const commessa = ref('')
const stato = ref('')

const filtriImpianti = useFiltersStore().impianti

const filtroNomeUrl = ref(filtriImpianti.nomeUrl)
const filtroOnline = ref(filtriImpianti.online)
const selectedTipo = ref(filtriImpianti.tipoImpianto)
const selectedCliente = ref(filtriImpianti.cliente)
const selectedCommessa = ref(filtriImpianti.commessa)
const selectedStato = ref(filtriImpianti.stato)

watch(filtroNomeUrl, (val) => filtriImpianti.nomeUrl = val)
watch(selectedTipo, (val) => filtriImpianti.tipoImpianto = val)
watch(selectedCliente, (val) => filtriImpianti.cliente = val)
watch(selectedCommessa, (val) => filtriImpianti.commessa = val)
watch(selectedStato, (val) => filtriImpianti.stato = val)
watch(filtroOnline, (val) => {
  // fetchImpianti()
  getCurrentImpianti(val)
})

enum OnlineStatus {
  Tutti = "Tutti gli impianti",
  Connessi = "Connessi",
  Disconnessi = "Disconnessi"
}

const onlineStatusOptions = [
  { label: OnlineStatus.Tutti, value: OnlineStatus.Tutti },
  { label: OnlineStatus.Connessi, value: OnlineStatus.Connessi },
  { label: OnlineStatus.Disconnessi, value: OnlineStatus.Disconnessi }
];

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
const impiantiOnline = ref<Impianto[]>([])
const impiantiOffline = ref<Impianto[]>([])
const currentImpianti = ref(impianti.value)
const loading = ref(false)

onMounted(async () => {
  loading.value = true
  await Promise.all([
    fetchImpianti(),
    fetchAutocomplete()
  ])
  loading.value = false
})

watch(impianti, () => {
  getCurrentImpianti(filtroOnline.value)
})

// const selectedTipo = ref<string[]>([])
// const selectedCliente = ref<string[]>([])
// const selectedCommessa = ref<string[]>([])
// const selectedStato = ref<string[]>([])

const autocomplete = ref<{
  tipoimpianto: string[], cliente: string[], commessa: string[], stato: string[]
}>({
  tipoimpianto: [], cliente: [], commessa: [], stato: []
})

watch(
  [filtroNomeUrl, tipoImpianto, cliente, commessa, stato, selectedTipo, selectedCliente, selectedCommessa, selectedStato],
  () => {
    fetchImpianti();
    fetchAutocomplete();
  }
)

async function fetchImpianti() {
  try {
    const data = await $fetch('/api/remotegate/impianti', {
      params: {
        filtro: filtroNomeUrl.value,
        tipoimpianto: selectedTipo.value,
        cliente: selectedCliente.value,
        commessa: selectedCommessa.value,
        stato: selectedStato.value,
      },
    });

    if (Array.isArray(data)) {
      impianti.value = data;
      impiantiOnline.value = []//impianti.value.filter(i => i.router?.ip_vpn)
      impiantiOffline.value = []//impianti.value.filter(i => !i.router?.ip_vpn)
      getCurrentImpianti(filtroOnline.value)
      getMobileRouters()
    }
  } catch (error) {
    console.error('Error fetching impianti:', error);
  }
}


async function fetchAutocomplete() {
  try {
    const data: {
      tipoimpianto?: string[],
      cliente?: string[],
      commessa?: string[],
      stato?: string[]
    } = await $fetch<{ tipoimpianto?: string[], cliente?: string[], commessa?: string[], stato?: string[] }>('/api/remotegate/impianti/autocomplete');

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
    impianto.router?.ip_vpn ? impiantiOnline.value.push(impianto) : impiantiOffline.value.push(impianto)
  })
}

const getCurrentImpianti = ((val: OnlineStatus) => {
  filtriImpianti.online = val
  switch (val) {
    case OnlineStatus.Tutti:
      currentImpianti.value = impianti.value
      break;
    case OnlineStatus.Connessi:
      currentImpianti.value = impiantiOnline.value
      break;
    case OnlineStatus.Disconnessi:
      currentImpianti.value = impiantiOffline.value
      break;

    default:
      break;
  }
})

const getStatoClass = (stato: string) => {
  let css = '';
  switch (stato.toUpperCase()) {
    case 'EXPIRED':
      css += 'bg-[#787878]/50'
      break;
    case 'DA AVVIARE':
      css += 'bg-warning/50'
      break;
    case 'ATTIVO':
      css += 'bg-success/40'
      break;

    default:
      break;
  }
  return css
}

const getImgTipoImpianto = (tipo: string) => {
  let imgUrl = undefined;
  if (tipo.length) {
    switch (tipo.toLowerCase()) {
      case 'pco web':
        imgUrl = '/images/logo_pweb.png'
        break;
      case 'xweb':
        imgUrl = '/images/logo_xweb.png'
        break;
      case 'plantmanager':
        imgUrl = '/images/logo_plantmanager.png'
        break;
      case 'plantmanager xs':
        imgUrl = '/images/logo_plantmanager_xs.png'
        break;
      case 'plantmanager lt':
        imgUrl = '/images/logo_plantmanager_lt.png'
        break;
      case 'plantmanager ld':
        imgUrl = '/images/logo_plantmanager_ld.png'
        break;
      case 'kis':
        imgUrl = '/images/logo_kis.png'
        break;
      case 'web server':
        imgUrl = '/images/logo_webserver.png'
        break;

      default:
        imgUrl = undefined
        break;
    }
  }
  return imgUrl
}

const getStatoColor = (stato: string): "error" | "success" | "primary" | "secondary" | "info" | "warning" | "neutral" | undefined => {
  switch (stato.toUpperCase()) {
    case 'EXPIRED':
      return 'neutral'
    case 'DA AVVIARE':
      return 'warning'
    case 'ATTIVO':
      return 'success'
    default:
      return undefined
  }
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