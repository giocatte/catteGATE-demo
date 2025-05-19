<template>
  <div class="contenitore_main">
    <div class="flex flex-col w-fit">
      <NuxtLink to="/utenti" class="backLink">
        <Icon name="ion:arrow-back" />
        <p class="w-fit text-sm">Torna alla lista utenti</p>
      </NuxtLink>
      <h1 class="w-fit text-2xl text-green-600 font-bold text-center">Crea Nuovo Utente</h1>
    </div>
    <form @submit.prevent="creaUtente" class="flex flex-col gap-y-3 justify-center">
      <UFormField v-if="user.isSuperAdmin"
        label="Username: se non impostato viene utlizato il campo Email." description="Es. utente@mail.it -> utente.mail">
        <UInput v-model="form.username" placeholder="Username modificabile solo per SuperAmministratore"
          class="w-full" />
      </UFormField>
      <UInput required v-model="form.email" placeholder="Email" autofocus />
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
      <USelect v-model="form.categoria" :items="categorieDisponibili" placeholder="Categoria" />
      <UInput required v-model="form.societa" placeholder="Società" />
      <UCheckbox required v-model="form.valido" label="Valido" color="success" />
      <!-- <UTooltip text="Il campo username Responsabile è precompilato con il tuo username" :content="{ side: 'top' }">
        <UInput required v-model="form.usernameresponsabile" placeholder="username Responsabile" disabled />
      </UTooltip> -->

      <UButton type="submit" label="Crea Utente" color="success" variant="subtle" size="xl"
        class="justify-center font-semibold" trailing-icon="ion:checkmark-circle-outline" />
    </form>
  </div>
</template>

<script setup lang="ts">
const categorieDisponibili = ["Utente", "Amministratore", "SuperAmministratore"]
const user = useUserStore()
const showPwd = ref(false)
const toast = useToast()

const form = reactive({
  username: '',
  password: '',
  nome: '',
  cognome: '',
  email: '',
  categoria: categorieDisponibili[0],
  societa: '',
  valido: true,
  usernameresponsabile: ''
})

async function creaUtente() {
  form.username = form.username === '' ? form.email.split(".")[0].replace('@', '.') : form.username
  form.usernameresponsabile = form.categoria === categorieDisponibili[2] ? '' : user.username
  const { data, error } = await useFetch('/api/remotegate/utenti', {
    method: 'POST' as any,
    body: form
  })
  if (error.value) {
    toast.add({
      title: 'Errore',
      description: `Errore durante la creazione dell'utente '${form.username}':${error.value.message}`,
      color: 'error',
      icon: 'ion:warning-outline'
    })
  } else {
    toast.add({
      title: 'Creazione',
      description: `Utente '${form.username}' creato con successo`,
      color: 'success',
      icon: 'ion:checkmark-circle-outline'
    })
    await navigateTo('/utenti')
  }
}
</script>

<style scoped></style>