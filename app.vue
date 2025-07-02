<template>
  <div v-if="isReady">
    <NuxtLoadingIndicator :height="5" style="background: var(--ui-primary);" />
    <NuxtLayout>
      <UApp>
        <NuxtPage />
      </UApp>
    </NuxtLayout>
  </div>
</template>


<script setup lang="ts">
import { NuxtPage, NuxtLayout, UApp } from '#components'
const tenantTheme = useState<string>('tenantTheme', () => '')
const isReady = ref(false)

onBeforeMount(() => {
  const hostname = window.location.hostname
  if (hostname.startsWith('criomega')) {
    document.documentElement.setAttribute('data-theme', 'criomega')
    tenantTheme.value = 'criomega'
  } else if (hostname.startsWith('clivet')) {
    document.documentElement.setAttribute('data-theme', 'clivet')
    tenantTheme.value = 'clivet'
  } else {
    document.documentElement.removeAttribute('data-theme')
    tenantTheme.value = ''
  }

  isReady.value = true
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