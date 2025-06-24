<template>
    <div>

        <UModal title="Certificati pendenti" description="Qui puoi gestire i certificati pendenti.">
            <UButton label="Certificati Pendenti" class="btn" size="xl" />
            <template #body>
                <UTable :items="pendingCerts" />
            </template>
            <template #footer>test footer</template>
        </UModal>
    </div>
</template>

<script setup lang="ts">
const pendingCerts = ref([])

onMounted(async () => {
    try {
    const res = $fetch('/api/mobilerouter/certificati/pending', { params: { cn: '001e4213941e' }, method: 'POST' })
    console.log("res:", res)
        
    } catch (error) {
        console.error("Errore fetch create csr",error)
    }

    // const res2 = await $fetch(`http://172.21.1.7:8080/create-csr/`, { params: { cn: '001e4213941e' }, method: 'POST' })
    // console.log("res2:", res2)

})
</script>

<style scoped></style>