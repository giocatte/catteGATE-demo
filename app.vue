<template>
  <UApp>
    <div class="w-full p-2.5 flex justify-end">
      <p v-if="user?.username" class="font-mono">user: {{ user.username }}</p>
    </div>
    <NuxtPage />
  </UApp>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user'
const user = useUserStore()
</script>

<style scoped></style>