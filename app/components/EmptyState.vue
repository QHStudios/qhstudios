<script setup lang="ts">
defineProps<{ message: string; hint?: string }>()
</script>

<template>
  <div class="qh-card border-dashed p-8 shadow-none">
    <p class="text-body">{{ message }}</p>
    <p v-if="hint" class="qh-data mt-2">{{ hint }}</p>
  </div>
</template>
