<template>
  <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
  <NuxtLoadingIndicator :height="5" style="background: var(--ui-primary);" />
  <UApp :toaster="{
    // position: ['/login', '/passwordReset'].includes(route.fullPath) ? 'bottom-center' : 'bottom-right',
    swipeThreshold: ['/login', '/passwordReset'].includes(route.fullPath) ? 5000 : 50,
    expand: ['/login', '/passwordReset'].includes(route.fullPath) ? false : true,
    // ui: { viewport: 'lg:w-lg' }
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