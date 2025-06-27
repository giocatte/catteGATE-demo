<template>
  <NuxtLoadingIndicator color="#7ba650" :height="5" />
  <NuxtLayout>
    <UApp>
      <NuxtPage />
    </UApp>
  </NuxtLayout>
</template>

<script setup lang="ts">
const config = useRuntimeConfig()
const tenantTheme = useState('tenantTheme', () => '')

// solo lato client lo aggiorni (fallback)
onMounted(() => {
  const hostname = window.location.hostname
  if (hostname.startsWith('criomega.')) {
    tenantTheme.value = 'criomega'
  } else if (hostname.startsWith('clivet.')) {
    tenantTheme.value = 'clivet'
  }
})

useHead({
  htmlAttrs: {
    'data-theme': tenantTheme.value
  }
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