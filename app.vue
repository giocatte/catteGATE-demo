<template>
  <UApp v-if="route" :toaster="{
    swipeThreshold: ['/login', '/passwordReset'].includes(route.fullPath) ? 5000 : 50,
    expand: ['/login', '/passwordReset'].includes(route.fullPath) ? false : true,
  }">
    <NuxtLoadingIndicator :height="5" style="background: var(--ui-primary);" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>

<script setup lang="ts">
const route = useRoute()
const { getServer, getClient, tenant } = useTenant()

useSeoMeta({
  // title: 'remoteGATE',
  description: 'remoteGATE: i tuoi impianti remoti sempre con te.',
  ogTitle: 'remoteGATE',
  ogDescription: 'remoteGATE: i tuoi impianti remoti sempre con te.',
  ogUrl: 'https://remotegate.it',
  twitterCard: 'summary_large_image',
  robots: 'index, follow',
})
defineWebPage({
  name: 'remoteGATE',
  url: 'https://remotegate.it',
})
// defineOgImageComponent('NuxtSeo', {
//   title: 'remoteGATE',
// })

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