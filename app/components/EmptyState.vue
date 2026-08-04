<script setup lang="ts">
defineProps<{ message: string; hint?: string }>()
</script>

<template>
  <div class="border-t border-line py-20 text-center">
    <p class="text-sm text-muted">{{ message }}</p>
    <p v-if="hint" class="mt-2 qh-label">{{ hint }}</p>
  </div>
</template>
