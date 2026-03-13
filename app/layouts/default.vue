<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const route = useRoute()

const open = ref(false)

const links = [{
  label: 'Home',
  icon: 'i-lucide-house',
  to: '/',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Actions',
  icon: 'i-lucide-table-of-contents',
  to: '/actions',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Modules',
  icon: 'i-lucide-component',
  to: '/modules',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Properties',
  icon: 'i-lucide-table-properties',
  to: '/properties',
  onSelect: () => {
    open.value = false
  }
}, {
  label: 'Controls',
  icon: 'i-lucide-lightbulb',
  to: '/controls',
  onSelect: () => {
    open.value = false
  }
}] satisfies NavigationMenuItem[][]

const groups = computed(() => [{
  id: 'links',
  label: 'Go to',
  items: links.flat()
}, {
  id: 'code',
  label: 'Code',
  items: [{
    id: 'source',
    label: 'View page source',
    icon: 'i-simple-icons-github',
    to: `https://github.com/nuxt-ui-templates/dashboard/blob/main/app/pages${route.path === '/' ? '/index' : route.path}.vue`,
    target: '_blank'
  }]
}])
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <!--      <template #header="{ collapsed }"> -->
      <!--      </template> -->

      <template #default="{ collapsed }">
        <UDashboardSearchButton :collapsed="collapsed" class="bg-transparent ring-default" />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="links"
          orientation="vertical"
          tooltip
          popover
        />
      </template>

      <!--      <template #footer="{ collapsed }"> -->
      <!--      </template> -->
    </UDashboardSidebar>

    <UDashboardSearch :groups="groups" />

    <slot />
  </UDashboardGroup>
</template>
