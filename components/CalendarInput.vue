<!-- components/CalendarInput.vue -->
<template>
  <div class="flex flex-row items-center gap-x-6">
    <UPopover>
      <UButton class="xl:min-w-56 justify-center" color="neutral" variant="subtle" icon="i-lucide-calendar">
        {{ modelValue ? df.format(modelValue.toDate()) : 'Imposta scadenza' }}
      </UButton>

      <template #content>
        <UCalendar v-model="modelValue" class="p-2">
          <template #heading="{ value }">
            <UFormField description="Imposta manualmente:" class="flex-1 flex flex-row items-center gap-x-1.5 mb-2"
              :ui="{ labelWrapper: 'justify-center' }">
              <UInput type="text" v-maska="'##/##/####'" placeholder="GG/MM/AAAA" v-model="modelValue"
                class="w-fit max-w-24" :ui="{ base: 'px-1 py-1 text-center placeholder:text-xs' }" />
            </UFormField>
            {{ value }}
          </template>
        </UCalendar>
      </template>
    </UPopover>
    <UButtonGroup>
      <UInput type="text" v-maska="'##/##/####'" placeholder="GG/MM/AAAA" v-model="modelValue" />
      <UButton label="set" />
    </UButtonGroup>
  </div>
</template>

<script setup lang="ts">
import { DateFormatter } from '@internationalized/date'
const df = new DateFormatter('it-IT', { dateStyle: 'medium' })

const props = defineProps<{
  modelValue: {
    type: any
    required: true
  }
}>()

const modelValue = props.modelValue

</script>

<style scoped></style>