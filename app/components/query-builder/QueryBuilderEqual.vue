<script setup lang="ts">
import { ref } from 'vue'
import type { Property } from '~/types'
import type { SelectItem } from '@nuxt/ui'

const appConfig = useAppConfig()

const props = defineProps<{
  type: string
  value: { left: string, right: string }
}>()

const emit = defineEmits<{
  (e: 'update', value: { left: string, right: string }): void
}>()

const textTypeValue = ref(props.value.left)
const textTypeValueOther = ref(props.value.right)
const selectedType = ref('text')
const selectedTypeOther = ref('text')
const itemTypes = ref<SelectItem[]>([
  { value: 'text', label: 'Text' }
])

if (props.value.left.startsWith('property_')) {
  selectedType.value = parseInt(props.value.left.split('_')[1])
}
if (props.value.right.startsWith('property_')) {
  selectedTypeOther.value = parseInt(props.value.left.split('_')[1])
}

const { data, error } = await useFetch<Property[]>(appConfig.api.url + '/properties', {
  lazy: true
})

watchEffect(() => {
  if (data.value) {
    itemTypes.value = [
      { value: 'text', label: 'Text' }
    ]

    for (const [property, propertyValue] of Object.entries(data.value)) {
      for (const [propertyId, propertyIdValue] of Object.entries(propertyValue)) {
        for (const [key, value] of Object.entries(propertyIdValue)) {
          itemTypes.value.push({ value: parseInt(value.split(':', 1)), label: property + ' > ' + propertyId + ' > ' + key })
        }
      }
    }
  }

  if (error.value) {
    console.error('Failed to load item types:', error.value)
  }
})

watch([textTypeValue, textTypeValueOther, selectedType, selectedTypeOther], () => {
  let leftVal = 'property_' + selectedType.value
  let rightVal = 'property_' + selectedTypeOther.value

  if (selectedType.value === 'text') {
    leftVal = textTypeValue.value
  }

  if (selectedTypeOther.value === 'text') {
    rightVal = textTypeValueOther.value
  }

  emit('update', { left: leftVal, right: rightVal })
})
</script>

<template>
  <div class="inline-block space-x-4">
    <USelect
      v-model="selectedType"
      :items="itemTypes"
      class="data-[state=open]:bg-elevated align-middle pt-2 pb-2 inline min-w-max align-middle"
      :ui="{ content: 'min-w-fit', trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
    />

    <UInput v-if="selectedType === 'text'" v-model="textTypeValue" class="align-middle" />

    <div class="inline align-middle">
      {{ type === 'equal' ? '==' : '!=' }}
    </div>

    <USelect
      v-model="selectedTypeOther"
      :items="itemTypes"
      class="data-[state=open]:bg-elevated align-middle pt-2 pb-2 inline min-w-max align-middle"
      :ui="{ content: 'min-w-fit', trailingIcon: 'group-data-[state=open]:rotate-180 transition-transform duration-200' }"
    />

    <UInput v-if="selectedTypeOther === 'text'" v-model="textTypeValueOther" class="align-middle" />
  </div>
</template>
