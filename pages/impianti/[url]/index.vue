<template>
  <div class="contenitore_main">
    <div class="flex flex-row justify-between">
      <NuxtLink v-if="daStessaCategoria" to="/impianti" class="backLink">
        <Icon name="ion:arrow-back" />
        Torna alla lista impianti
      </NuxtLink>
      <NuxtLink v-else :to="prevRoute" class="backLink">
        <Icon name="ion:arrow-back" />
        Torna indietro
      </NuxtLink>
      <UButton v-if="impianto" icon="ion:ios-trash-outline" label="Elimina Impianto" color="error" variant="solid"
        class="font-semibold shadow-2xl hover:shadow-xs dark:text-default"
        @click="eliminaImpianto(impianto?.nome, impianto?.url, impianto?.idmobilerouter)" />
    </div>
    <h1 class="title">Modifica Impianto <span class="font-normal italic" v-if="impianto?.nome">{{
      impianto.nome }}
      </span></h1>
    <div v-if="pending">Caricamento...</div>
    <div v-else>
      <UContainer>

        <LazyConfirModal :title="modalTitle" :open="openModal" @close="handleModalClose" :options="[
          { label: 'No', value: false, color: 'error' }, { label: 'Sì', value: true, color: 'success' }
        ]" />

        <form v-if="impianto" @submit.prevent="salvaModifiche"
          class="flex flex-col gap-y-3 justify-center lg:grid lg:grid-cols-2 lg:gap-x-5">
          <UFormField required label="Nome impianto">
            <UInput required v-model="form.nome" placeholder="Nome impianto" class="w-full" />
          </UFormField>
          <UFormField required label="URL impianto">
            <UInput required class="w-full cursor-not-allowed text-default" :model-value="`${form.url}.remotegate.it`"
              disabled />
          </UFormField>
          <UFormField label="Dettaglio URL">
            <UInput v-model="form.percorsoiniziale" placeholder="Dettaglio URL" class="w-full" />
          </UFormField>
          <UFormField label="Dominio">
            <USelect v-model="form.scheme" :items="['http', 'https']" placeholder="Dominio" class="w-full" />
          </UFormField>
          <UFormField required label="Tipo impianto">
            <UInputMenu required v-model="form.tipoimpianto" :items="tipoItems" class="w-full"
              :ui="{ leading: 'p-0', base: 'pl-8' }">
              <template #leading>
                <UButton v-if="form.tipoimpianto" variant="ghost" icon="lucide:x" @click="form.tipoimpianto = ''" />
              </template>
            </UInputMenu>
          </UFormField>
          <UFormField label="Commessa">
            <UInputMenu v-model="form.commessa" create-item :items="commessaItems" class="w-full"
              @create="createCommessa" :ui="{ leading: 'p-0', base: 'pl-8' }">
              <template #leading>
                <UButton v-if="form.commessa" variant="ghost" icon="lucide:x" @click="form.commessa = ''" />
              </template>
            </UInputMenu>
          </UFormField>
          <UFormField label="Cliente">
            <UInputMenu v-model="form.cliente" create-item :items="clienteItems" class="w-full" @create="createCliente"
              :ui="{ leading: 'p-0', base: 'pl-8' }">
              <template #leading>
                <UButton v-if="form.cliente" variant="ghost" icon="lucide:x" @click="form.cliente = ''" />
              </template>
            </UInputMenu>
          </UFormField>
          <UFormField label="Stato">
            <UInputMenu v-model="form.stato" create-item :items="statoItems" class="w-full" @create="createStato"
              :ui="{ leading: 'p-0', base: 'pl-8' }">
              <template #leading>
                <UButton v-if="form.stato" variant="ghost" icon="lucide:x" @click="form.stato = ''" />
              </template>
            </UInputMenu>
          </UFormField>

          <UFormField label="Scadenza impianto">
            <div class="flex flex-row items-center gap-x-5">
              <UPopover>
                <UButton class="xl:min-w-56 justify-center" color="neutral" variant="subtle" icon="i-lucide-calendar">
                  {{ calendarioScadenza
                    ? df.format(calendarioScadenza.toDate(getLocalTimeZone()))
                    : 'Scegli una data' }}
                </UButton>
                <template #content>
                  <UCalendar v-model="calendarioScadenza" class="p-2" />
                </template>
              </UPopover>
              <UInput :ui="{ base: 'text-center', }" v-maska="'##/##/####'" placeholder="GG/MM/AAAA"
                v-model="inputScadenza" size="lg" />
            </div>
          </UFormField>

          <UButton type="submit" label="Salva impianto" color="success" variant="solid" size="xl" class="btn submit"
            icon="ion:checkmark-circle-outline" />

          <!-- <div class="justify-center lg:justify-self-center lg:col-span-2 mt-12 flex flex-row gap-x-10">
            <NuxtLink :to="`/impianti/${url}/utenti`">
              <UBadge label="Gestisci utenti" icon="lucide:users-round" size="lg" variant="solid" color="info"
                class=" text-foreground" />
            </NuxtLink>
            <NuxtLink v-if="impianto.url && config" target="_blank" external class="cursor-pointer"
              :href="`/api/remotegate/grantUrl?url=${impianto.scheme}://${impianto.url}.remotegate.it${impianto.percorsoiniziale}`">
              <UBadge label="Vai al supervisore" size="lg" variant="solid" color="primary" class=" text-foreground"
                icon="lucide:external-link" />
            </NuxtLink>
          </div> -->
        </form>
      </UContainer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { reactive } from 'vue'
import { DateFormatter, getLocalTimeZone, parseDate } from '@internationalized/date'
import { vMaska } from 'maska/vue'

const df = new DateFormatter('it-IT', {
  dateStyle: 'medium'
})
const calendarioScadenza = shallowRef() //shallowRef(parseDate('2099-12-31'))
const inputScadenza = ref('')

const route = useRoute()
const router = useRouter()
const prevRoute = router.options.history.state.back?.toString()
const daStessaCategoria = computed(() => {
  if (!prevRoute) return false
  else if (route.path.includes(prevRoute)) return true
  return false
})
const config = useRuntimeConfig()
const url = route.params.url as string
const toast = useToast()

const statoItems = ref(['DA VERIFICARE', 'DA AVVIARE', 'ATTIVO', 'SCADUTO'])
const tipoItems = ref<string[]>([])
const clienteItems = ref<string[]>([])
const commessaItems = ref<string[]>([])
function createStato(item: string) {
  statoItems.value.push(item)
  form.stato = item
}
// function createTipo(item: string) {
//   tipoItems.value.push(item)
//   form.tipoimpianto = item
// }
function createCliente(item: string) {
  clienteItems.value.push(item)
  form.cliente = item
}
function createCommessa(item: string) {
  commessaItems.value.push(item)
  form.commessa = item
}


const impianto = ref<any>(null)
const pending = ref(true)

const fetchImpianto = async () => {
  try {
    pending.value = true
    impianto.value = await $fetch(`/api/remotegate/impianti/${url}`)

    // Popola il form con i dati aggiornati
    Object.assign(form, {
      nome: impianto.value?.nome || '',
      url: impianto.value?.url || '',
      idmobilerouter: impianto.value?.idmobilerouter || '',
      loginuser: impianto.value?.loginuser || '',
      percorsoiniziale: impianto.value?.percorsoiniziale || '',
      scheme: impianto.value?.scheme || 'http',
      tipoimpianto: impianto.value?.tipoimpianto || '',
      commessa: impianto.value?.commessa || '',
      cliente: impianto.value?.cliente || '',
      stato: impianto.value?.stato || '',
      scadenzaimpianto: impianto.value?.scadenzaimpianto || ''
    })

    if (impianto.value?.scadenzaimpianto?.length) {
      const jsDate = new Date(impianto.value.scadenzaimpianto)
      jsDate.setHours(jsDate.getHours() + 2)
      calendarioScadenza.value = parseDate(jsDate.toISOString().split('T')[0])
    }

  } catch (e: any) {
    toast.add({ color: 'error', title: `Errore fetching Impianto ${url}`, description: e.statusMessage })
  } finally {
    pending.value = false
    finish()
  }
}
const user = useUserStore()
const { setToast } = useGlobalToast()
import { Categoria } from '@/server/utils/roles'
const { start, finish } = useLoadingIndicator()
onMounted(async () => {
  if (user.categoria !== Categoria.SuperAmministratore) {
    setToast('error', 'Non autorizzato', 'Non sei autorizzato a visionare questa pagina.')
    await navigateTo('/impianti')
  }
  else {
    start({ force: true })
    fetchImpianto()
    getAutocompleteFields()
  }
})

const form = reactive({
  nome: impianto.value?.nome || '',
  url: impianto.value?.url || '',
  idmobilerouter: impianto.value?.idmobilerouter || '',
  loginuser: impianto.value?.loginuser || '',
  percorsoiniziale: impianto.value?.percorsoiniziale || '',
  scheme: impianto.value?.scheme || 'http',
  tipoimpianto: impianto.value?.tipoimpianto || '',
  commessa: impianto.value?.commessa || '',
  cliente: impianto.value?.cliente || '',
  stato: impianto.value?.stato || '',
  scadenzaimpianto: impianto.value?.scadenzaimpianto || ''
})

const getAutocompleteFields = (async () => {
  try {
    const data = await $fetch('/api/remotegate/impianti/autocomplete');
    if (data) {
      // statoItems.value = data.stato || [],
      tipoItems.value = data.tipologia_impianto || [],
        commessaItems.value = data.commessa || [],
        clienteItems.value = data.cliente || [],
        data.stato ? data.stato.map((s) => { if (!statoItems.value.includes(s)) statoItems.value.push(s) }) : null
    }

  } catch (error) {
    console.error('Error fetching autocomplete data:', error);
  }
})

watch(calendarioScadenza, (val) => {
  if (val === undefined) {
    // console.log("calendarioScadenza", val)
    form.scadenzaimpianto = ''
    inputScadenza.value = ''
  }
  else {
    console.log("calendarioScadenza", val.day, val.month, val.year)
    form.scadenzaimpianto = val.toString()
    const jsDate = val.toDate(getLocalTimeZone())
    const giorno = String(jsDate.getDate()).padStart(2, '0')
    const mese = String(jsDate.getMonth() + 1).padStart(2, '0')
    const anno = jsDate.getFullYear()
    inputScadenza.value = `${giorno}/${mese}/${anno}`
    console.log(inputScadenza.value)
  }
})

watch(inputScadenza, (val) => {
  const match = val.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (match) {
    const [_, gg, mm, aaaa] = match
    calendarioScadenza.value = parseDate(`${aaaa}-${mm}-${gg}`)
  }
})


const openModal = ref(false)
const modalTitle = ref('')
let onCloseModal: (result: boolean) => void

function handleModalClose(val: boolean) {
  openModal.value = false
  onCloseModal?.(val)
}

function chiediConferma(title: string): Promise<boolean> {
  return new Promise((resolve) => {
    modalTitle.value = title
    openModal.value = true
    onCloseModal = resolve
  })
}


async function salvaModifiche() {
  const confermato = await chiediConferma(`Confermi le modifiche apportate a ${impianto.value?.nome}?`)
  if (confermato) {
    const { error } = await useFetch(`/api/remotegate/impianti/${url}`, {
      method: 'PUT' as any,
      body: form
    })

    if (error.value) {
      toast.add({
        title: 'Errore salvataggio',
        description: `Impianto "${url}" non modificato, errore: ${error.value.message ?? 'errore sconosciuto, riprovare.'}`,
        color: 'error',
        icon: 'ion:warning-outline'
      });
    } else {
      toast.add({
        title: 'Modifiche salvate',
        description: `Impianto "${url}" modificato con successo.`,
        color: 'success',
        icon: 'ion:checkmark-circle-outline'
      });
    }
  }
}

async function eliminaImpianto(nome: string, url: string, idmobilerouter: string) {
  const confermaElimina = await chiediConferma(`Sei sicuro di voler eliminare ${nome}?`)
  if (confermaElimina) {
    try {
      const res = await $fetch(`/api/remotegate/impianti/${url}`, {
        method: 'DELETE',
        params: {
          maclaninterna: idmobilerouter
        }
      } as any);

      if (res?.success) {
        // console.log(`Impianto "${nome}" eliminato logicamente.`);
        await navigateTo('/impianti');
        toast.add({
          title: 'Impianto eliminato',
          description: `Impianto "${nome}" eliminato con successo.`,
          color: 'success',
          icon: 'ion:checkmark-circle-outline'
        });
      } else {
        toast.add({
          title: 'Errore',
          description: `Impossibile eliminare l'impianto "${nome}".`,
          color: 'error',
          icon: 'ion:warning-outline'
        });
      }
    } catch (error: any) {
      console.error(`Errore durante l'eliminazione dell'impianto "${nome}":`, error);
      toast.add({
        title: 'Errore eliminazione',
        description: error?.data?.message || error.message,
        color: 'error',
        icon: 'ion:warning-outline'
      });
    }
  }
}
</script>