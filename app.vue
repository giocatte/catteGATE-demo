<template>
  <UApp>
    <UContainer>
      <!-- barra utente -->
      <div class="w-full p-2.5 flex justify-end">
        <p v-if="user?.username?.length > 0" class="font-mono">user: {{ user.username }}</p>
      </div>

      <!-- contenuto pagine -->
      <NuxtPage />
    </UContainer>
  </UApp>
</template>


<script setup lang="ts">
import { useUserStore } from '@/stores/user'
const user = useUserStore()
user.loadFromStorage()
</script>

<style scoped></style>