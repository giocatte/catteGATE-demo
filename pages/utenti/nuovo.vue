<template>
  <div class="contenitore_main p-4">
    <NuxtLink to="/utenti" class="text-lg text-gray-200 hover:text-gray-400 flex items-center mb-4">
      <Icon name="ion:arrow-back"></Icon>
      Torna alla lista utenti
    </NuxtLink>

    <h2 class="text-xl font-bold mb-4">Nuovo Utente</h2>

    <form @submit.prevent="creaUtente" class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <input v-model="form.username" placeholder="Username" class="input" required />
      <input v-model="form.password" type="password" placeholder="Password" class="input" required />
      <input v-model="form.nome" placeholder="Nome" class="input" required />
      <input v-model="form.cognome" placeholder="Cognome" class="input" required />
      <input v-model="form.email" type="email" placeholder="Email" class="input" required />
      <select v-model="form.categoria" class="input">
        <option v-for="cat in categorieDisponibili" :key="cat" :value="cat">{{ cat }}</option>
      </select>
      <input v-model="form.societa" placeholder="Società" class="input" />
      <label class="flex items-center gap-2">
        <input type="checkbox" v-model="form.valido" />
        Valido
      </label>
      <input v-model="form.usernameresponsabile" type="text" placeholder="username Responsabile" class="input" disabled/>
      <div class="col-span-2">
        <button type="submit" class="button">Crea utente</button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const categorieDisponibili = ["Utente", "Amministratore", "SuperAmministratore"]
const user = useUserStore()

const form = reactive({
  username: '',
  password: '',
  nome: '',
  cognome: '',
  email: '',
  categoria: 'Utente',
  societa: '',
  valido: true,
  usernameresponsabile: user.username
})

async function creaUtente() {
  const { data, error } = await useFetch('/api/utenti', {
    method: 'POST' as any,
    body: form
  })
  if (error.value) {
    alert('Errore durante la creazione utente: ' + error.value.message)
  } else {
    alert('Utente creato con successo')
    router.push('/utenti')
  }
}
</script>

<style scoped></style>