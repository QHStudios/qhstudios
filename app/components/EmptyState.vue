<script setup lang="ts">
defineProps<{ message: string; hint?: string }>()
</script>

<template>
  <div class="qh-card items-center py-16 text-center shadow-soft">
    <p class="font-semibold text-muted">{{ message }}</p>
    <p v-if="hint" class="mt-2 qh-label">{{ hint }}</p>
  </div>
</template>
