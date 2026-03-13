<script setup lang="ts">
const appConfig = useAppConfig()

const open = ref(false)

const state = ref({
  condition: '',
  request: '',
  properties: ''
})

const toast = useToast()
const emit = defineEmits<{
  (e: 'saved'): void
}>()

async function onSubmit() {
  const payload = {
    ...state.value,
    properties: state.value.properties.split(',').map(item => Number(item))
  }

  try {
    await $fetch(appConfig.api.url + '/actions/', {
      method: 'POST',
      body: payload
    })

    emit('saved')

    toast.add({
      title: 'Added!'
    })
  } catch (err: any) {
    toast.add({
      title: 'Error!',
      description: err?.message || 'Unknown error'
    })
  }

  open.value = false
}
</script>

<template>
  <UModal v-model:open="open" title="New action" description="Add a new action to the database">
    <UButton label="New action" icon="i-lucide-plus" />

    <template #body>
      <UForm
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="Condition" name="condition">
          <UInput v-model="state.condition" placeholder="1 == 1" class="w-full" />
        </UFormField>
        <UFormField label="Request" name="request">
          <UInput v-model="state.request" placeholder="{}" class="w-full" />
        </UFormField>
        <UFormField label="Properties" name="properties">
          <UInput v-model="state.properties" placeholder="" class="w-full" />
        </UFormField>
        <div class="flex justify-end gap-2">
          <UButton
            label="Cancel"
            color="neutral"
            variant="subtle"
            @click="open = false"
          />
          <UButton
            label="Create"
            color="primary"
            variant="solid"
            type="submit"
          />
        </div>
      </UForm>
    </template>
  </UModal>
</template>
