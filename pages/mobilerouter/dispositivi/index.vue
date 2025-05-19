<!-- pages/mobilerouter/index.vue -->
<template>
    <div class="contenitore_main">
        <h1 class="text-2xl font-bold mb-4">Elenco Mobile Router</h1>
        <ul>
            <li v-for="router in routers" :key="router.seriale" class="border-b py-2">
                <div class="font-semibold">{{ router.modello }} ({{ router.seriale }})</div>
                <div class="text-sm text-gray-500">MAC LAN: {{ router.maclaninterna }} | Stato: {{ router.stato }}</div>
            </li>
        </ul>
    </div>
</template>

<script setup>
const { data: routers } = await useFetch('/api/mobilerouter')
</script>
