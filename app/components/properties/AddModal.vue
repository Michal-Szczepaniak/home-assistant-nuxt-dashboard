<script setup lang="ts">
const appConfig = useAppConfig()

const props = defineProps<{
  openDialog?: Ref<boolean>
  mode?: string
  id?: string
}>()

const state = ref({
  property: '',
  property_id: '',
  key: '',
  type: '',
  value: ''
})

const toast = useToast()
const emit = defineEmits<{
  (e: 'saved'): void
}>()

if (props.mode && props.mode === 'update') {
  watch(() => props.openDialog, async (newValue) => {
    if (newValue) {
      try {
        state.value = await $fetch(appConfig.api.url + '/property/' + props.id, {
          method: 'GET'
        })
      } catch (err: any) {
        toast.add({
          title: 'Error!',
          description: err?.message || 'Unknown error'
        })
      }
    }
  })
}

async function onSubmit() {
  try {
    await $fetch(appConfig.api.url + '/properties/', {
      method: 'POST',
      body: state.value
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

  props.openDialog.value = false
}
</script>

<template>
  <UModal title="New property" description="Add a new property to the database">
    <UButton v-if="mode !== 'update'" label="New property" icon="i-lucide-plus" />

    <template #body>
      <UForm
        :state="state"
        class="space-y-4"
        @submit="onSubmit"
      >
        <UFormField label="property" name="property">
          <UInput v-model="state.property" placeholder="" class="w-full" />
        </UFormField>
        <UFormField label="property_id" name="property_id">
          <UInput v-model="state.property_id" placeholder="" class="w-full" />
        </UFormField>
        <UFormField label="key" name="key">
          <UInput v-model="state.key" placeholder="" class="w-full" />
        </UFormField>
        <UFormField label="type" name="type">
          <UInput v-model="state.type" placeholder="" class="w-full" />
        </UFormField>
        <UFormField label="value" name="value">
          <UInput v-model="state.value" placeholder="" class="w-full" />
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
