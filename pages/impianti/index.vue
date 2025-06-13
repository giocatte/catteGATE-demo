<template>
  <div class="contenitore_main">
    <div class="flex flex-row items-center justify-between">
      <h1 class="title">Gestione Impianti</h1>
      <UButton v-if="user?.categoria !== 'Utente'" to="/impianti/nuovo" label="Nuovo" icon="ion:add-circle-outline"
        variant="solid" class="btn" />
    </div>
    <USeparator :ui="{ border: 'border-black' }" label="Filtri di ricerca" class="text-default" />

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

    <USeparator v-if="!loading" :ui="{ border: 'border-black' }" :label="`Impianti trovati: ${impianti.length}`" />
    <div v-if="impianti && impianti.length" class="flex flex-col gap-y-4 lg:grid lg:grid-cols-2 lg:gap-8"
      :class="impianti.length > 3 ? 'xl:grid-cols-4' : impianti.length > 2 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'">
      <UCard v-for="impianto in impianti" :key="impianto.url" variant="soft"
        :class="impianto.router?.ip_vpn ? 'border-[#3dbc15] shadow-[0_0_10px_1px_#3dbc15]' : 'border-gray-600 shadow-[0_0_10px_1px_#4a5565]'"
        :ui="{
          root: 'rounded-xl border-px',
          header: 'p-1.5 sm:px-8 lg:py-4 flex flex-col items-start bg-background-top text-default rounded-t-xl',
          body: 'p-1.5 sm:px-8 lg:py-4 overflow-hidden grid grid-cols-12',
          footer: 'p-2 sm:px-8 lg:py-4'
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
          <div class="col-span-8 flex flex-col gap-y-0.5">
            <p v-if="user.isAdmin" class="text-sm">
              Stato:
              <!-- <UBadge v-if="impianto.stato" :label="impianto.stato" class="font-semibold py-0.5" variant="subtle"
                :color="getStatoColor(impianto.stato)" /> -->
              <span v-if="impianto.stato" class="font-semibold px-1.5 py-0.5 border-[1px] border-transparent rounded-md"
                :class="getStatoClass(impianto.stato)">
                {{ impianto.stato }}
              </span>
            </p>
            <p v-if="user.isAdmin" class="text-sm">
              Cliente: <span class="font-semibold" v-if="impianto.cliente">{{ impianto.cliente }}</span></p>
            <p class="text-sm">
              Scadenza: <span class="font-semibold" v-if="impianto.scadenzaimpianto">{{ new
                DateFormatter('it-IT').format(new
                  Date(impianto.scadenzaimpianto)) }}</span></p>
            <p v-if="user.isAdmin" class="text-sm">
              Commessa: <span class="font-semibold" v-if="impianto.commessa">{{ impianto.commessa }}</span></p>
            <p v-if="user.isAdmin" class="text-sm">
              <img v-if="impianto.tipoimpianto" :src="getImgTipoImpianto(impianto.tipoimpianto)"
                :alt="`Immagine ${impianto.tipoimpianto}`" class="inline-block">
              <!-- <span class="font-semibold" v-if="impianto.tipoimpianto">{{ impianto.tipoimpianto }}</span> -->
            </p>
          </div>
          <div class="col-start-10 col-span-3 justify-self-end flex flex-col items-center gap-y-4">
            <a v-if="impianto.url && config" target="_blank" external class="cursor-pointer"
              :href="`/api/remotegate/grantUrl?url=${impianto.scheme}://${impianto.url}.remotegate.it${impianto.percorsoiniziale}`">
              <UBadge icon="lucide:external-link" variant="subtle" color="success"
                class="size-16 rounded-lg p-2 bg-background-top text-background"
                :ui="{ leadingIcon: 'w-full h-full' }" />
            </a>
            <div class="flex flex-row gap-x-2 items-center justify-center">
              <ULink v-if="user.isAdmin" :to="`/impianti/${impianto.url}`" class="cursor-pointer">
                <UBadge icon="lucide:pencil" size="lg" variant="solid" color="warning"
                  class="bg-background-top text-warning" />
              </ULink>
              <ULink v-if="user.isAdmin" :to="`/impianti/${impianto.url}/utenti`" class="cursor-pointer">
                <UBadge icon="ion:people" size="lg" variant="solid" color="info" class="bg-background-top text-info" />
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
import { DateFormatter, Time } from '@internationalized/date'

const user = useUserStore()
const config = useRuntimeConfig()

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
      // user.isSuperAdmin ? getMobileRouters() : null
      getMobileRouters()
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
  })
}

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