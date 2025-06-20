<template>
    <div>
    </div>
</template>

<script setup lang="ts">
const test = ref('')
const route = useRoute()

onMounted(async () => {
    try {
        const res = await $fetch(`/api/mobilerouter/get-certificate/1001`)
        console.log(res)
    } catch (err) {
        console.error("Errore nel recupero certificato:", err)
    }
})


</script>

<style scoped></style>