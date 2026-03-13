<script setup lang="ts">
import { ref } from 'vue'
import type { Action } from '~/types'
import { parseCondition, serializeCondition } from '~/utils'
import { useRoute } from 'vue-router'

const route = useRoute()
const toast = useToast()
const id = route.params.id as string
let originalProperties: number[] = []

const appConfig = useAppConfig()

const query = ref([])

function addItem(type: string) {
  query.value.push({ type: type, value: { left: '', right: '' } })
}

function removeItem() {
  query.value.splice(query.value.length - 1, 1)
}

async function submit() {
  const payload = {
    ...data.value,
    properties: data.value?.properties.split(',').map((item: any) => Number(item))
  }

  try {
    await $fetch(appConfig.api.url + '/actions/' + id, {
      method: 'POST',
      body: payload
    })

    await nextTick(() => {
      executeFetch()
    })

    toast.add({
      title: 'Saved!'
    })
  } catch (err: any) {
    toast.add({
      title: 'Error!',
      description: err?.message || 'Unknown error'
    })
  }
}

const { data, status, execute: executeFetch } = await useFetch<Action>(appConfig.api.url + '/actions/' + id, {
  lazy: true,
  onResponse({ response }) {
    originalProperties = response._data?.properties
  },
  onResponseError({ response }) {
    toast.add({
      title: 'Failed to fetch data',
      description: response.statusText
    })
  }
})

watch([data], () => {
  query.value = parseCondition(data.value.condition)
})

watch(query, () => {
  if (data.value) {
    data.value.condition = serializeCondition(query.value)

    const props = new Set<number>()

    query.value.forEach((item) => {
      if (item.type === 'equal' || item.type === 'notequal') {
        if (item.value.left.startsWith('property_')) {
          props.add(parseInt(item.value.left.split('_')[1]))
        }
        if (item.value.right.startsWith('property_')) {
          props.add(parseInt(item.value.right.split('_')[1]))
        }
      }
    })

    data.value.properties = [...props]
  }
}, { deep: true })
</script>

<template>
  <UDashboardPanel id="actions-edit">
    <template #header>
      <UDashboardNavbar title="Edit action">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right />
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap gap-4">
        <div v-for="(item) in query" class="border rounded-lg p-4 flex-auto flex justify-center relative">
          <QueryBuilderEqual
            v-if="item.type === 'equal' || item.type === 'notequal'"
            :type="item.type"
            :value="item.value"
            @update="val => item.value = val"
          />
          <QueryBuilderAnd
            v-if="item.type === 'and' || item.type === 'or'"
            :type="item.type"
            :value="item.value"
            @update="val => item.value = val"
          />
          <QueryBuilderBracket
            v-if="item.type === 'open' || item.type === 'close'"
            :type="item.type"
            :value="item.value"
            @update="val => item.value = reactive(val)"
          />
        </div>
      </div>

      <div class="place-self-center">
        <UButton
          label="Add =="
          icon="i-lucide-plus"
          class="align-middle ml-10"
          @click="addItem('equal')"
        />
        <UButton
          label="Add !="
          icon="i-lucide-plus"
          class="align-middle ml-10"
          @click="addItem('notequal')"
        />
        <UButton
          label="Add and"
          icon="i-lucide-plus"
          class="align-middle ml-10"
          @click="addItem('and')"
        />
        <UButton
          label="Add or"
          icon="i-lucide-plus"
          class="align-middle ml-10"
          @click="addItem('or')"
        />
        <UButton
          label="Add ("
          icon="i-lucide-plus"
          class="align-middle ml-10"
          @click="addItem('open')"
        />
        <UButton
          label="Add )"
          icon="i-lucide-plus"
          class="align-middle ml-10"
          @click="addItem('close')"
        />
        <UButton
          label="Remove"
          icon="i-lucide-minus"
          class="align-middle ml-10 bg-red-700 text-white hover:bg-red-800 active:bg-red-900"
          @click="removeItem()"
        />
      </div>

      <div v-if="status === 'success'" class="place-self-center w-full space-y-4">
        <label class="block text-md font-medium text-center">
          Request
        </label>

        <textarea
          v-model="data.request"
          class="border rounded p-2 w-full"
          rows="1"
          wrap="soft"
          @keydown.enter.prevent
          @input="e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }"
        />

        <label class="block text-md font-medium text-center">
          Properties
        </label>

        <textarea
          v-model="data.properties"
          class="border rounded p-2 w-full"
          rows="1"
          wrap="soft"
          @keydown.enter.prevent
          @input="e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }"
        />

        <label class="block text-sm font-medium text-center text-gray-500">
          {{ originalProperties }}
        </label>

        <label class="block text-md font-medium text-center">
          Condition
        </label>

        <textarea
          v-model="data.condition"
          class="border rounded p-2 w-full"
          rows="1"
          wrap="soft"
          @keydown.enter.prevent
          @input="e => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 'px'; }"
        />

        <div class="flex justify-center">
          <UButton
            label="Save"
            icon="i-lucide-save"
            @click="submit()"
          />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
