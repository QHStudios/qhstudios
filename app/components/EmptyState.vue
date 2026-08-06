<script setup lang="ts">
defineProps<{ message: string; hint?: string }>()
</script>

<template>
  <!-- Aligned to the log gutter, so an empty list holds the same shape as a
       full one instead of becoming a centred box the layout has to make room
       for. -->
  <div class="qh-grid border-t border-line py-12">
    <span class="qh-index">--</span>
    <div>
      <p class="text-muted">{{ message }}</p>
      <p v-if="hint" class="qh-mono-plain mt-2">{{ hint }}</p>
    </div>
  </div>
</template>
