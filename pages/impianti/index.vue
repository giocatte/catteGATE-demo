<template>
  <div class="contenitore_main">
    <div class="flex flex-row items-center justify-between">
      <h1 class="title">Gestione Impianti</h1>
      <UButton v-if="user.isSuperAdmin" to="/impianti/nuovo" label="Nuovo" icon="lucide:circle-plus" variant="solid"
        class="btn" />
    </div>

    <!-- <USeparator :ui="{ border: 'border-transparent', label: 'text-background-top' }" label="Filtri di ricerca" /> -->
    <p class="found">Filtri di ricerca</p>

    <div class="mx-auto flex flex-col lg:flex-row items-center gap-2.5 xl:gap-5 w-full"
      :class="user.isAdmin ? 'xl:w-3/5' : 'xl:w-4/5'">
      <UInput v-model="filtroNomeUrl" placeholder="Nome o URL" autofocus class="w-full"
        :class="user.isAdmin ? 'lg:flex-2/3 xl:flex-2/3' : 'lg:flex-1/3 xl:flex-1/3'">
        <template #trailing>
          <UButton v-if="filtroNomeUrl.length" icon="lucide:circle-x" @click="filtroNomeUrl = ''" variant="ghost"
            class="rounded-full" />
        </template>
      </UInput>
      <ClientOnly>
        <USelect placeholder="Stato connessione" :items="onlineStatusOptions" v-model="filtroOnline" color="neutral"
          class="w-full lg:flex-1/3" :ui="{ item: 'text-xs xl:text-sm' }">
        </USelect>
      </ClientOnly>
      <USelectMenu v-if="user.isUtente" v-model="selectedTipo" :items="autocomplete.tipoimpianto" multiple
        placeholder="Seleziona tipo impianto" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
        class="w-full xl:flex-1/3" :ui="{ input: 'pl-7' }" />
    </div>

    <UCollapsible v-if="user.isAdmin" :default-open="filtriAttiviCheck()"
      class="w-full flex flex-col items-center justify-center"
      :ui="{ content: 'order-2 w-full grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4' }">
      <UButton trailing-icon="i-lucide-chevron-down" class="group order-1 mb-2.5" variant="ghost"
        :ui="{ trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200 bg-white' }" />
      <template #content>
        <USelectMenu v-model="selectedTipo" :items="autocomplete.tipoimpianto" multiple
          placeholder="Seleziona tipo impianto" :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
          :ui="{ input: 'pl-7', leading: 'p-0', base: 'pl-8' }">
          <template #leading>
            <UButton v-if="selectedTipo.length > 0" variant="ghost" icon="lucide:circle-x" @click="selectedTipo = []" />
          </template>
        </USelectMenu>
        <USelectMenu v-model="selectedCliente" :items="autocomplete.cliente" multiple placeholder="Seleziona cliente"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
          :ui="{ input: 'pl-7', leading: 'p-0', base: 'pl-8' }">
          <template #leading>
            <UButton v-if="selectedCliente.length > 0" variant="ghost" icon="lucide:circle-x"
              @click="selectedCliente = []" />
          </template>
        </USelectMenu>
        <USelectMenu v-model="selectedCommessa" :items="autocomplete.commessa" multiple placeholder="Seleziona commessa"
          :search-input="{ placeholder: 'Cerca...', icon: 'i-lucide-search' }"
          :ui="{ input: 'pl-7', leading: 'p-0', base: 'pl-8' }">
          <template #leading>
            <UButton v-if="selectedCommessa.length > 0" variant="ghost" icon="lucide:circle-x"
              @click="selectedCommessa = []" />
          </template>
        </USelectMenu>
        <USelectMenu v-model="selectedStato" :items="autocomplete.stato" multiple placeholder="Seleziona stato"
          :ui="{ leading: 'p-0', base: 'pl-8' }">
          <template #leading>
            <UButton v-if="selectedStato.length > 0" variant="ghost" icon="lucide:circle-x"
              @click="selectedStato = []" />
          </template>
        </USelectMenu>
      </template>
    </UCollapsible>

    <p class="found mb-10">{{ `Impianti trovati: ${loading ? '' : currentImpianti.length}` }} </p>

    <div v-if="loading" class="text-center">
      <NuxtImg src="/images/spinningball.gif" class="worker mx-auto" format="webp" />
    </div>

    <div v-if="!loading && currentImpianti && currentImpianti.length"
      class="flex flex-col gap-y-4 lg:grid lg:grid-cols-2 lg:gap-8"
      :class="currentImpianti.length > 3 ? 'xl:grid-cols-4' : currentImpianti.length > 2 ? 'xl:grid-cols-3' : 'xl:grid-cols-2'">
      <UChip v-for="impianto in currentImpianti" :key="impianto.url" :color="impianto.ip_vpn ? 'success' : 'neutral'"
        inset :ui="{ base: 'ring-0 top-1.5 xl:top-2.5 right-1.5 xl:right-2.5 size-4 xl:size-6' }" class="chip">
        <UCard variant="soft" :ui="{
          root: 'w-full h-full bg-background-top/90 divide-none rounded-xl border-px',
          header: 'relative p-2.5 sm:px-5 lg:py-4 flex flex-col items-start bg-background-top text-default rounded-t-xl',
          body: 'p-2.5 sm:px-5 lg:py-4 overflow-hidden grid grid-cols-12',
          footer: 'p-2.5 sm:px-5 lg:py-4'
        }">
          <template #header>
            <UTooltip :text="impianto.nome">
              <p class="xl:text-lg font-bold text-ellipsis line-clamp-1 max-w-11/12">{{ impianto.nome }}</p>
            </UTooltip>
            <p class="text-xs xl:text-sm">
              <Icon v-if="impianto.scheme === 'https'" name="ion:lock-closed-outline"></Icon>
              {{ impianto.url }}.remotegate.it
            </p>
          </template>

          <template #default>
            <div class="col-span-8 flex flex-col gap-y-0.5 justify-evenly *:text-sm">
              <p v-if="user.isAdmin">Contratto:&nbsp;&nbsp;
                <span v-if="impianto.stato"
                  class="font-semibold py-0.5 border-[1px] border-transparent rounded-md text-black"
                  :class="getStatoClass(impianto.stato)">
                  {{ impianto.stato }}
                </span>
              </p>
              <p class="text-sm *:font-semibold">Scadenza:
                <NuxtTime v-if="impianto.scadenzaimpianto" :datetime="impianto.scadenzaimpianto" locale="it-IT"
                  date-style="long" />
                <span v-else>nessuna</span>
              </p>
              <p v-if="user.isAdmin">
                Cliente: <span class="font-semibold" v-if="impianto.cliente">{{ impianto.cliente }}</span></p>
              <p v-if="user.isAdmin">
                Commessa: <span class="font-semibold" v-if="impianto.commessa">{{ impianto.commessa }}</span></p>
              <UTooltip :text="`Tipo impianto: ${impianto.tipoimpianto ? impianto.tipoimpianto : 'non specificato'}`"
                arrow :content="{ align: 'center', side: 'right' }">
                <NuxtImg
                  :src="impianto.tipologia_impianto_img ? `/images/${impianto.tipologia_impianto_img}` : `/images/logo_WebServerGenerico.png`"
                  :alt="`Immagine ${impianto.tipoimpianto}`" class="inline-block h-5 w-[137px]" format="webp" />
                <!-- <p v-else>Tipo impianto: {{ impianto.tipoimpianto }}</p> -->
                <!-- <span class="font-semibold" v-if="impianto.tipoimpianto">{{ impianto.tipoimpianto }}</span> -->
              </UTooltip>
            </div>
            <div class="col-start-10 col-span-3 justify-self-end flex flex-col items-center gap-y-4">
              <UTooltip text="Accedi alla supervisione dell'impianto" arrow>
                <NuxtLink v-if="impianto.url && config" target="_blank" external class="cursor-pointer"
                  :href="`/api/remotegate/grantUrl?url=${impianto.scheme}://${impianto.url}.remotegate.it${impianto.percorsoiniziale}`">
                  <UBadge icon="lucide:arrow-up-right" variant="solid"
                    class="size-16 rounded-lg p-2 text-background-top bg-background cursor-pointer"
                    :ui="{ leadingIcon: 'w-full h-full' }" />
                </NuxtLink>
              </UTooltip>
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

          <template #footer v-if="user.isSuperAdmin && impianto?.ip_vpn">
            <div class="flex flex-row items-center justify-evenly gap-x-2 *:text-sm">
              <p v-if="impianto?.ip_vpn">IP LAN: <b>{{ impianto.ip_vpn }}</b></p>
              <p v-if="impianto?.inizio_collegamento">
                Inizio collegamento:
                <NuxtTime :datetime="impianto.inizio_collegamento" locale="it-IT" />
              </p>
            </div>
          </template>
        </UCard>
      </UChip>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'default',
})

import { useUserStore } from '@/stores/user'
import { ref, watch, onMounted } from 'vue'
import { useFiltersStore } from '@/stores/filters'

const user = useUserStore()
const config = useRuntimeConfig()
const route = useRoute()
const toast = useToast()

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
  ip_vpn?: string,
  inizio_collegamento?: string
  tipologia_impianto_nome: string
  tipologia_impianto_img: string
}

const impianti = ref<Impianto[]>([])
const impiantiOnline = ref<Impianto[]>([])
const impiantiOffline = ref<Impianto[]>([])
const currentImpianti = ref(impianti.value)
const loading = ref(false)

const { start, finish } = useLoadingIndicator()

onMounted(async () => {
  start({ force: true })
  loading.value = true
  const cookie = useCookie<string>('redirect-from')
  if (cookie.value) {
    toast.add({ title: 'Non autorizzato', description: `Il tuo account non dispone dei permessi necessari per accedere alla pagina "${cookie.value}"`, icon: 'ion:warning-outline', color: 'error' })
    cookie.value = '' // elimina il cookie
  }

  await Promise.all([
    fetchImpianti(),
    fetchAutocomplete()
  ])
  loading.value = false
})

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
      popolaImpianti()
      getCurrentImpianti(filtroOnline.value)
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
  } finally {
    finish()
  }
}

const popolaImpianti = (() => {
  impiantiOnline.value = []
  impiantiOffline.value = []

  impianti.value.map((impianto) => {
    impianto?.ip_vpn ? impiantiOnline.value.push(impianto) : impiantiOffline.value.push(impianto)
  })
})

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

const filtriAttiviCheck = () => {
  if (filtriImpianti.tipoImpianto.length || filtriImpianti.cliente.length || filtriImpianti.commessa.length || filtriImpianti.stato.length) return true
  else return false
}

const getStatoClass = (stato: string) => {
  let css = '';
  switch (stato.toUpperCase()) {
    case 'DA VERIFICARE':
      css += 'bg-[#e49191] px-1.5'
      break;
    case 'DA AVVIARE':
      css += 'bg-[#f1d477] px-1.5'
      break;
    case 'ATTIVO':
      css += 'bg-[#3dbc15] px-1.5'
      break;
    case 'SCADUTO':
      css += 'bg-[#dbdbdb] px-1.5'
      break;

    default:
      css += 'text-foreground px-0'
      break;
  }
  return css
}

// const getImgTipoImpianto = (tipo: string) => {
//   let imgUrl = undefined;
//   if (tipo.length) {
//     switch (tipo.toLowerCase()) {
//       case 'pco web':
//         imgUrl = '/images/logo_pweb.png'
//         break;
//       case 'xweb':
//         imgUrl = '/images/logo_xweb.png'
//         break;
//       case 'plantmanager':
//         imgUrl = '/images/logo_plantmanager.png'
//         break;
//       case 'plantmanager xs':
//         imgUrl = '/images/logo_plantmanager_xs.png'
//         break;
//       case 'plantmanager lt':
//         imgUrl = '/images/logo_plantmanager_lt.png'
//         break;
//       case 'plantmanager ld':
//         imgUrl = '/images/logo_plantmanager_ld.png'
//         break;
//       case 'kis':
//         imgUrl = '/images/logo_kis.png'
//         break;
//       case 'web server':
//         imgUrl = '/images/logo_webserver.png'
//         break;

//       default:
//         imgUrl = '/images/logo_WebServerGenerico.png'
//         break;
//     }
//   }
//   return imgUrl
// }
</script>
<style>
div.chip>span.bg-success {
  background-color: #3dbc15;
}
</style>