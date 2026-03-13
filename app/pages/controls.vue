<script setup lang="ts">
import { capitalize } from 'vue'

const appConfig = useAppConfig()
const toast = useToast()

const itemsByCategory = ref<Record<string, { id: string, value: boolean }[]>>({})
const status = ref<'pending' | 'success' | 'error'>('pending')
let isInitial = true

async function fetchItems() {
  try {
    if (isInitial) status.value = 'pending'
    const data = await $fetch(appConfig.api.url + '/properties')

    itemsByCategory.value = {}
    for (const [property, propertyValue] of Object.entries(data)) {
      for (const [propertyId, propertyIdValue] of Object.entries(propertyValue)) {
        for (const [key, value] of Object.entries(propertyIdValue)) {
          if (key !== 'enable') continue

          if (!itemsByCategory.value[property]) {
            itemsByCategory.value[property] = []
          }

          const enabled = value.split(': ', 2)[1]

          itemsByCategory.value[property].push({
            id: propertyId,
            value: Boolean(enabled === true || enabled === 'true')
          })
        }
      }
    }

    console.log(itemsByCategory.value)

    if (isInitial) status.value = 'success'
    isInitial = false
  } catch (err: any) {
    toast.add({
      title: 'Fetch error',
      description: err.message || String(err)
    })
    if (isInitial) status.value = 'error'
  }
}

fetchItems()

const interval = setInterval(fetchItems, 1000)
onUnmounted(() => clearInterval(interval))

async function toggle(category: string, item: { id: string, value: boolean }) {
  item.value = !item.value

  try {
    await $fetch(appConfig.api.url + '/properties', {
      method: 'POST',
      body: {
        property: category,
        property_id: item.id,
        key: 'enable',
        type: 'bool',
        value: item.value.toString()
      }
    })
  } catch (err: any) {
    item.value = !item.value

    toast.add({
      title: 'Failed to update',
      description: err.message || String(err)
    })
  }
}
</script>

<template>
  <div v-if="status === 'pending'">
    Loading...
  </div>

  <div v-else-if="status === 'error'">
    Failed to load
  </div>

  <div class="w-full max-h-[80vh] overflow-auto p-4 space-y-6">
    <div v-for="(items, category) in itemsByCategory" :key="category">
      <h2 class="mb-2 text-lg font-semibold capitalize">
        {{ category }}
      </h2>

      <div class="grid gap-4" style="grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));">
        <div
          v-for="item in items"
          :key="item.id"
          class="aspect-square flex flex-col items-center justify-center border rounded-lg p-4"
        >
          <span class="mb-2 text-sm text-center">{{ capitalize(item.id) }}</span>
          <button
            class="px-4 py-2 rounded text-white w-full"
            :class="item.value ? 'bg-green-600' : 'bg-gray-500'"
            @click="toggle(category, item)"
          >
            {{ item.value ? 'ON' : 'OFF' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
