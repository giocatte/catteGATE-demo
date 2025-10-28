<template>
  <div class="contenitore_main">
    <div class="flex flex-col w-fit gap-y-2">
      <NuxtLink to="/utenti" class="backLink">
        <Icon name="ion:arrow-back" />Torna alla lista utenti
      </NuxtLink>
      <h1 class="title">Crea Nuovo Utente</h1>
    </div>
    <UContainer>
      <form @submit.prevent="creaUtente" class="flex flex-col gap-y-3 justify-center lg:grid lg:grid-cols-2 lg:gap-x-5">
        <!-- <UFormField v-if="user.isSuperAdmin" label="Username: se non impostato viene utlizato il campo Email."
          description="Es. utente@mail.it -> utente.mail">
          <UInput v-model="form.username" placeholder="Username modificabile solo per SuperAmministratore"
            class="w-full" />
        </UFormField> -->
        <UFormField required label="Email">
          <UInput required v-model="form.email" placeholder="Email" autofocus class="w-full" />
        </UFormField>
        <UFormField required label="Password">
          <UInput required v-model="form.password" placeholder="Password" :type="showPwd ? 'text' : 'password'"
            :ui="{ trailing: 'pe-1' }" class="w-full">
            <template #trailing>
              <UButton color="neutral" variant="link" size="sm" :icon="showPwd ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                :aria-label="showPwd ? 'Hide password' : 'Show password'" :aria-pressed="showPwd"
                aria-controls="password" @click="showPwd = !showPwd" />
            </template>
          </UInput>
        </UFormField>
        <UFormField label="Nome">
          <UInput v-model="form.nome" placeholder="Nome" class="w-full" />
        </UFormField>
        <UFormField label="Cognome">
          <UInput v-model="form.cognome" placeholder="Cognome" class="w-full" />
        </UFormField>
        <UFormField required label="Categoria">
          <USelect required v-model="form.categoria" :items="categoriaOptions" placeholder="Categoria"
            class="w-full" />
        </UFormField>
        <UFormField label="Società">
          <UInput v-model="form.societa" placeholder="Società" class="w-full" />
        </UFormField>
        <UFormField label="Valido" hidden>
          <UCheckbox v-model="form.valido" label="Valido" color="success" />
        </UFormField>

        <UButton type="submit" label="Crea Utente" color="success" variant="solid" size="xl"
          class="btn submit"
          icon="ion:checkmark-circle-outline" />
      </form>
    </UContainer>
  </div>
</template>

<script setup lang="ts">
import bcrypt from 'bcryptjs'

const categorieDisponibili = ["Utente", "Amministratore", "SuperAmministratore"]

const categoriaOptions = computed(() =>
  categorieDisponibili.map((cat) => ({
    value: cat,
    label: cat === "Amministratore"
      ? 'SuperUtente'
      : cat // lascio gli altri invariati
  }))
)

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
  form.username = form.username === '' ? form.email.replace('.', '').replace('@', '.') : form.username
  form.usernameresponsabile = form.categoria === categorieDisponibili[2] ? '' : user.username
  showPwd.value = false
  // form.password = bcrypt.hashSync(form.password, 10)
  const { data, error } = await useFetch('/api/remotegate/utenti', {
    method: 'POST' as any,
    body: form
  })
  if (error.value) {
    toast.add({
      title: 'Errore',
      description: `Errore durante la creazione dell'utente '${form.email}':${error.value.message}`,
      color: 'error',
      icon: 'ion:warning-outline'
    })
  } else {
    toast.add({
      title: 'Creazione',
      description: `Utente '${form.email}' creato con successo`,
      color: 'success',
      icon: 'ion:checkmark-circle-outline'
    })
    await navigateTo('/utenti')
  }
}
</script>

<style scoped></style>