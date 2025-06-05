<template>
  <NuxtLayout>
    <UApp>
      <NuxtPage />
    </UApp>
  </NuxtLayout>
</template>

<script setup lang="ts">
//abilitare per buttare l'utente fuori dalla sessione anche se sta ancora navigando
// onMounted(() => {
// logoutOutUser
// });

async function logoutOutUser() {
  const interval = setInterval(() => {
    const user = useUserStore();
    user.loadFromStorage(); // questo invalida se scaduto
    if (!user.isAuthenticated) {
      clearInterval(interval);
      navigateTo("/login");
    }
  }, 10 * 1000); // ogni 10 secondi
}

</script>

<style>
.page-enter-active,
.page-leave-active {
  transition: all 0.25s;
}

.page-enter-from,
.page-leave-to {
  opacity: 0;
  filter: blur(1rem);
}
</style>