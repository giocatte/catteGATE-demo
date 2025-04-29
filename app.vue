<template>
  <UApp>
    <div class="w-full flex justify-end">
      <p v-if="user" class="mr-2 mt-2 font-mono">user: {{ user.username }}</p>
    </div>
    <NuxtPage />
  </UApp>
</template>

<script setup lang="ts">
import { useUserStore } from '@/stores/user'
const user = useUserStore()
</script>

<style scoped></style>