<template>
  <div class="contenitore_main">
    <div class="flex flex-col w-fit">
      <NuxtLink to="/utenti" class="backLink">
        <Icon name="ion:arrow-back" />
        <p class="w-fit text-sm">Torna alla lista utenti</p>
      </NuxtLink>
      <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Nuovo Utente</h1>
    </div>
    <form @submit.prevent="creaUtente" class="flex flex-col gap-y-3 justify-center">
      <UInput required v-model="form.username" placeholder="Username" autofocus />
      <UInput v-model="form.password" placeholder="Password" :type="showPwd ? 'text' : 'password'"
        :ui="{ trailing: 'pe-1' }">
        <template #trailing>
          <UButton color="neutral" variant="link" size="sm" :icon="showPwd ? 'i-lucide-eye-off' : 'i-lucide-eye'"
            :aria-label="showPwd ? 'Hide password' : 'Show password'" :aria-pressed="showPwd" aria-controls="password"
            @click="showPwd = !showPwd" />
        </template>
      </UInput>
      <UInput required v-model="form.nome" placeholder="Nome" />
      <UInput required v-model="form.cognome" placeholder="Cognome" />
      <UInput required v-model="form.email" placeholder="Email" />
      <USelect v-model="form.categoria" :items="categorieDisponibili" placeholder="Categoria" />
      <UInput required v-model="form.societa" placeholder="Società" />
      <UCheckbox required v-model="form.valido" label="Valido" color="success" />
      <UTooltip text="Il campo username Responsabile è precompilato con il tuo username" :content="{ side: 'top' }">
        <UInput required v-model="form.usernameresponsabile" placeholder="username Responsabile" disabled />
      </UTooltip>

      <UButton type="submit" label="Crea Utente" color="success" variant="subtle" size="xl"
        class="justify-center font-semibold" trailing-icon="ion:checkmark-circle-outline" />
    </form>
  </div>
</template>

<script setup lang="ts">
const router = useRouter()
const categorieDisponibili = ["Utente", "Amministratore", "SuperAmministratore"]
const user = useUserStore()
const showPwd = ref(false)

const form = reactive({
  username: '',
  password: '',
  nome: '',
  cognome: '',
  email: '',
  categoria: categorieDisponibili[0],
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