<script setup lang="ts">
defineProps({
  type: { type: String, required: true }
})
</script>

<template>
  <div class="inline-block space-x-4">
    <div class="inline align-middle">
      {{ type === 'open' ? '(' : ')' }}
    </div>
  </div>
</template>
