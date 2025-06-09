<template>
    <div class="p-6">
        <h1 class="text-2xl font-bold mb-4">Client OpenVPN Connessi</h1>

        <div v-if="pending" class="text-gray-500">
            Caricamento...
        </div>

        <div v-else-if="error" class="text-red-500 p-4 bg-red-50 rounded">
            Errore: {{ error.message }}
        </div>

        <div v-else class="overflow-x-auto">
            <table class="min-w-full border border-gray-300">
                <thead class="">
                    <tr>
                        <th class="px-4 py-2 text-left">Nome</th>
                        <th class="px-4 py-2 text-left">IP Reale</th>
                        <th class="px-4 py-2 text-left">IP Virtuale</th>
                        <th class="px-4 py-2 text-left">Host</th>
                        <th class="px-4 py-2 text-left">Bytes RX</th>
                        <th class="px-4 py-2 text-left">Bytes TX</th>
                        <th class="px-4 py-2 text-left">Connesso dal</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="client in data" :key="client.virtualAddress" class="border-t">
                        <td class="px-4 py-2 font-medium">{{ client.commonName }}</td>
                        <td class="px-4 py-2">{{ client.realAddress }}</td>
                        <td class="px-4 py-2">{{ client.virtualAddress }}</td>
                        <td class="px-4 py-2">{{ client.host }}</td>
                        <td class="px-4 py-2">{{ formatBytes(client.bytesReceived) }}</td>
                        <td class="px-4 py-2">{{ formatBytes(client.bytesSent) }}</td>
                        <td class="px-4 py-2">{{ formatDate(client.connectedSince) }}</td>
                    </tr>
                </tbody>
            </table>

            <div class="mt-4 text-sm text-gray-500">
                Totale client: {{ data?.length || 0 }}
            </div>
        </div>

        <button @click="refresh()" class="mt-4 bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">
            Aggiorna
        </button>
    </div>
</template>

<script setup>
// Fetch data con auto-refresh
const { data, pending, error, refresh } = await useFetch('/api/mobilerouter/connected-clients', {
    server: false // Solo lato client per dati real-time
})

// Formatta bytes in formato leggibile
const formatBytes = (bytes) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Formatta data
const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleString('it-IT')
}

// Auto-refresh ogni 30 secondi
onNuxtReady(() => {
    const interval = setInterval(() => {
        refresh()
    }, 30000)
})

onUnmounted(() => {
    clearInterval(interval)
})
</script>