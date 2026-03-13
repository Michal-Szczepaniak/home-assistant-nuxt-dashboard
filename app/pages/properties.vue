<script setup lang="ts">
import type { SelectItem, TableColumn } from '@nuxt/ui'
import { upperFirst } from 'scule'
import { getPaginationRowModel } from '@tanstack/table-core'
import type { Row } from '@tanstack/table-core'
import type { Property } from '~/types'
import { ref } from 'vue'

const UAvatar = resolveComponent('UAvatar')
const UButton = resolveComponent('UButton')
const UBadge = resolveComponent('UBadge')
const UDropdownMenu = resolveComponent('UDropdownMenu')
const UCheckbox = resolveComponent('UCheckbox')

const toast = useToast()
const table = useTemplateRef('table')
const appConfig = useAppConfig()

const columnFilters = ref([{
  id: 'id',
  value: ''
}])
const columnVisibility = ref()
const rowSelection = ref({ 1: true })
const values = ref([])
const updateOpen = ref(false)
const updateId = ref(false)

const { data, status, execute: executeFetch } = await useFetch<Property[]>(appConfig.api.url + '/properties', {
  lazy: true,
  onResponse({ response }) {
    values.value = []
    for (const [property, propertyValue] of Object.entries(response._data)) {
      for (const [propertyId, propertyIdValue] of Object.entries(propertyValue)) {
        for (const [key, value] of Object.entries(propertyIdValue)) {
          values.value.push({ id: value.split(':', 1)[0], value: value.split(':', 2)[1], path: property + ' > ' + propertyId + ' > ' + key })
        }
      }
    }
  }
})

function getRowItems(row: Row<Property>) {
  return [
    {
      type: 'label',
      label: 'Actions'
    },
    {
      label: 'Edit',
      icon: 'i-lucide-edit',
      onSelect() {
        updateId.value = row.getValue<string>('id')
        updateOpen.value = true
      }
    },
    {
      label: 'Delete',
      icon: 'i-lucide-delete',
      async onSelect() {
        try {
          await $fetch(appConfig.api.url + '/property/' + row.getValue<string>('id'), {
            method: 'DELETE'
          })

          await nextTick(() => {
            executeFetch()
          })

          toast.add({
            title: 'Deleted!'
          })
        } catch (err: any) {
          toast.add({
            title: 'Error!',
            description: err?.message || 'Unknown error'
          })
        }
      }
    }
  ]
}

const columns: TableColumn<User>[] = [
  {
    accessorKey: 'id',
    header: 'ID',
    cell: ({ row }) => row.original.id
  },
  {
    accessorKey: 'value',
    header: 'Property value',
    cell: ({ row }) => row.original.value
  },
  {
    accessorKey: 'path',
    header: 'Property path',
    cell: ({ row }) => row.original.path
  },
  {
    id: 'actions',
    cell: ({ row }) => {
      return h(
        'div',
        { class: 'text-right' },
        h(
          UDropdownMenu,
          {
            content: {
              align: 'end'
            },
            items: getRowItems(row)
          },
          () =>
            h(UButton, {
              icon: 'i-lucide-ellipsis-vertical',
              color: 'neutral',
              variant: 'ghost',
              class: 'ml-auto'
            })
        )
      )
    }
  }
]

const statusFilter = ref('all')

watch(() => statusFilter.value, (newVal) => {
  if (!table?.value?.tableApi) return

  const statusColumn = table.value.tableApi.getColumn('status')
  if (!statusColumn) return

  if (newVal === 'all') {
    statusColumn.setFilterValue(undefined)
  } else {
    statusColumn.setFilterValue(newVal)
  }
})

const pagination = ref({
  pageIndex: 0,
  pageSize: 10
})
</script>

<template>
  <UDashboardPanel id="properties">
    <template #header>
      <PropertiesAddModal
        :id="updateId"
        v-model:open="updateOpen"
        :open-dialog="updateOpen"
        :mode="'update'"
        @saved="executeFetch()"
      />
      <UDashboardNavbar title="Properties">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <PropertiesAddModal @saved="executeFetch()" />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <div class="flex flex-wrap items-center justify-between gap-1.5">
        <UInput
          :model-value="(table?.tableApi?.getColumn('id')?.getFilterValue() as string)"
          class="max-w-sm"
          icon="i-lucide-search"
          placeholder="Filter targets..."
          @update:model-value="table?.tableApi?.getColumn('id')?.setFilterValue($event)"
        />

        <div class="flex flex-wrap items-center gap-1.5">
          <UDropdownMenu
            :items="
              table?.tableApi
                ?.getAllColumns()
                .filter((column: any) => column.getCanHide())
                .map((column: any) => ({
                  label: upperFirst(column.id),
                  type: 'checkbox' as const,
                  checked: column.getIsVisible(),
                  onUpdateChecked(checked: boolean) {
                    table?.tableApi?.getColumn(column.id)?.toggleVisibility(!!checked)
                  },
                  onSelect(e?: Event) {
                    e?.preventDefault()
                  }
                }))
            "
            :content="{ align: 'end' }"
          >
            <UButton
              label="Display"
              color="neutral"
              variant="outline"
              trailing-icon="i-lucide-settings-2"
            />
          </UDropdownMenu>
        </div>
      </div>

      <UTable
        ref="table"
        v-model:column-filters="columnFilters"
        v-model:column-visibility="columnVisibility"
        v-model:row-selection="rowSelection"
        v-model:pagination="pagination"
        :pagination-options="{
          getPaginationRowModel: getPaginationRowModel()
        }"
        class="shrink-0"
        :data="values"
        :columns="columns"
        :loading="status === 'pending'"
        :ui="{
          base: 'table-fixed border-separate border-spacing-0',
          thead: '[&>tr]:bg-elevated/50 [&>tr]:after:content-none',
          tbody: '[&>tr]:last:[&>td]:border-b-0',
          th: 'py-2 first:rounded-l-lg last:rounded-r-lg border-y border-default first:border-l last:border-r',
          td: 'border-b border-default'
        }"
      />

      <div class="flex items-right justify-end gap-3 border-t border-default pt-4 mt-auto">
        <div class="flex items-center gap-1.5">
          <UPagination
            :default-page="(table?.tableApi?.getState().pagination.pageIndex || 0) + 1"
            :items-per-page="table?.tableApi?.getState().pagination.pageSize"
            :total="table?.tableApi?.getFilteredRowModel().rows.length"
            @update:page="(p: number) => table?.tableApi?.setPageIndex(p - 1)"
          />
        </div>
      </div>
    </template>
  </UDashboardPanel>
</template>
