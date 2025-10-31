<template>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <NuxtLoadingIndicator :height="5" style="background: var(--ui-primary);" />
  <UApp v-if="route" :toaster="{
    swipeThreshold: ['/login', '/passwordReset'].includes(route.fullPath) ? 5000 : 50,
    expand: ['/login', '/passwordReset'].includes(route.fullPath) ? false : true,
  }">
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
const route = useRoute()
const { getServer, getClient, tenant } = useTenant()

// Server-side first
let currentTenant = getServer()
if (!currentTenant) currentTenant = getClient()
tenant.value = currentTenant
console.debug("app.vue tenant:", tenant.value)

watchEffect(() => {
  document?.documentElement?.setAttribute('data-theme', currentTenant)
})

const showTenant = computed(() => {
  switch (tenant.value) {
    case 'criomega':
      return 'Criomega -'
    case 'ferrari':
      return 'Ferrari -'
    case 'mdservice':
      return 'MD service -'

    default:
      return ''
  }
})
useSeoMeta({
  title: showTenant.value
})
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