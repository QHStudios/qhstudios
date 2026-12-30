<script setup lang="ts">
/**
 * The mark of whoever has the controls. Outlined when it is an offer (a
 * button on the host screen), filled when it is a fact.
 */
defineProps<{ filled?: boolean }>()
</script>

<template>
  <svg
    width="1em"
    height="1em"
    viewBox="0 0 24 24"
    :fill="filled ? 'currentColor' : 'none'"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    class="shrink-0"
  >
    <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5L3 8z" />
  </svg>
</template>
