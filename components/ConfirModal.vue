<script setup lang="ts">
const props = defineProps<{
    open: boolean
    title: string
    options: Array<{
        label: string
        value: boolean
        color: "error" | "neutral" | "primary" | "secondary" | "success" | "info" | "warning"
    }>
}>()
const emit = defineEmits<{ close: [boolean] }>()
</script>

<template>
    <UModal :open="open" :title="title" :close="{ onClick: () => emit('close', false) }"
        :ui="{ wrapper: 'max-w-[calc(100%_-_2rem)]', title: 'text-xl', footer: 'justify-center' }">
        <template #footer>
            <div class="flex gap-10">
                <UButton v-for="opt in props.options" variant="solid" :label="opt.label"
                    @click="emit('close', opt.value)" :color="opt.color"
                    class="min-w-16 bg-white border flex justify-center text-lg text-gray-700 font-semibold cursor-pointer"
                    :class="opt.color === 'error' ? 'text-red-500 hover:text-white' : opt.color === 'success' ? 'text-green-500 hover:text-white' : ''" />
            </div>
        </template>
    </UModal>
</template>
