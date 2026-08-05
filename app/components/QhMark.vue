<script setup lang="ts">
/**
 * The QH monogram: an H set inside a Q. The ring and tail read as a Q at any
 * size; the inner strokes resolve into an H once it is large enough to matter.
 * Drawn with `currentColor` so it inherits ink from whatever it sits in.
 */
withDefaults(defineProps<{ size?: number | string }>(), { size: 28 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    focusable="false"
    class="shrink-0"
  >
    <!-- Q, the bowl -->
    <circle cx="15" cy="15" r="12.25" stroke="currentColor" stroke-width="2.5" />
    <!-- Q, the tail. Swings out on hover of the enclosing link; see .qh-mark-tail. -->
    <path
      class="qh-mark-tail"
      d="M22.5 22.5 L29.5 29.5"
      stroke="currentColor"
      stroke-width="2.5"
      stroke-linecap="square"
    />
    <!-- H, the counters -->
    <path
      d="M9.5 8 V22 M20.5 8 V22 M9.5 15 H20.5"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="square"
    />
  </svg>
</template>
