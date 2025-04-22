<template>
    <div class="contenitore_main p-4">
      <div class="flex justify-between mb-6">
        <h1 class="text-xl font-bold">Gestione Impianti</h1>
        <NuxtLink v-if="user.categoria !== 'Utente'" to="/impianti/nuovo" class="button">
          <i class="fas fa-plus-circle"></i>&nbsp;INSERISCI NUOVO IMPIANTO
        </NuxtLink>
      </div>
  
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mb-6">
        <input v-model="filtro" class="filterBox" placeholder="Nome o URL" />
        <input v-model="tipoImpianto" class="filterBox" placeholder="Tipo impianto" />
        <template v-if="user.categoria !== 'Utente'">
          <input v-model="cliente" class="filterBox" placeholder="Cliente" />
          <input v-model="commessa" class="filterBox" placeholder="Commessa" />
          <input v-model="stato" class="filterBox" placeholder="Stato" />
        </template>
      </div>
  
      <div v-if="loading" class="text-center">
        <img src="/images/spinningball.gif" class="worker mx-auto" />
      </div>
  
      <table class="tableproject w-full text-left" v-if="impianti.length">
        <tbody>
          <tr v-for="impianto in impianti" :key="impianto.url">
            <td>
              <b class="text-lg">{{ impianto.nome }}</b><br />
              <span class="text-sm">
                <i v-if="impianto.scheme === 'https'" class="fas fa-lock"></i>
                {{ impianto.url }}.remotegate.it
              </span>
              <div class="tags mt-2">
                <div class="leftTags">
                  <span class="tag tipoimpianto">{{ impianto.tipoimpianto }}</span>
                  <span v-if="user.categoria !== 'Utente'" class="tag commessa">{{ impianto.commessa }}</span>
                  <span v-if="user.categoria !== 'Utente'" class="tag cliente">{{ impianto.cliente }}</span>
                </div>
                <div class="rightTags">
                  <span v-if="impianto.scadenzaimpianto" class="tag scadenzaimpianto">
                    Scadenza: {{ new Date(impianto.scadenzaimpianto).toLocaleDateString() }}
                  </span>
                  <span v-if="user.categoria !== 'Utente'" class="tag stato">{{ impianto.stato }}</span>
                </div>
              </div>
            </td>
            <td v-if="user.categoria !== 'Utente'">
              <a class="button" @click.prevent="modifica(impianto.url)"><i class="fas fa-edit"></i></a>
            </td>
            <td v-if="user.categoria !== 'Utente'">
              <a class="button" @click.prevent="associa(impianto.url)"><i class="fas fa-users"></i></a>
            </td>
            <td>
              <a :href="`grant?url=https://${impianto.url}.remotegate.it${impianto.percorsoiniziale}`" target="_blank" class="button">
                <i class="fas fa-external-link-alt"></i>
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </template>
  
  <script setup>
  import { useUserStore } from '@/stores/user'
  import { ref, watch, onMounted } from 'vue'
  
  const user = useUserStore()
  user.loadFromStorage()
  
  const filtro = ref('')
  const tipoImpianto = ref('')
  const cliente = ref('')
  const commessa = ref('')
  const stato = ref('')
  
  const impianti = ref([])
  const loading = ref(false)
  
  async function fetchImpianti() {
    loading.value = true
    const { data, error } = await useFetch('/api/impianti', {
      params: {
        filtro: filtro.value,
        tipoimpianto: tipoImpianto.value,
        cliente: cliente.value,
        commessa: commessa.value,
        stato: stato.value
      }
    })
    if (!error.value) impianti.value = data.value
    loading.value = false
  }
  
  watch([filtro, tipoImpianto, cliente, commessa, stato], fetchImpianti)
  
  onMounted(fetchImpianti)
  
  function modifica(url) {
    console.log('Modifica impianto:', url)
    // TODO: apri modale
  }
  
  function associa(url) {
    console.log('Associa utenti a:', url)
    // TODO: apri modale
  }
  </script>
  
  <style scoped>
  .button {
    @apply bg-green-700 text-white py-2 px-4 rounded mt-2 inline-block;
  }
  .tag {
    @apply inline-block text-xs bg-gray-200 rounded px-2 py-1 m-1;
  }
  </style>
  