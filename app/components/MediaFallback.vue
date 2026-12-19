<script setup lang="ts">
/**
 * What a picture frame shows when there is no picture: the studio's two discs,
 * large, in the current tone. It is a designed stand-in rather than a fake
 * avatar or a grey box, and it makes no claim to be a photograph.
 */
defineProps<{ label?: string }>()
</script>

<template>
  <div class="relative h-full w-full overflow-hidden bg-tone-soft">
    <svg
      viewBox="0 0 200 160"
      preserveAspectRatio="xMidYMid slice"
      class="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <circle cx="74" cy="76" r="50" fill="var(--qh-tone)" fill-opacity="0.2" />
      <circle cx="126" cy="76" r="50" fill="var(--qh-tone)" fill-opacity="0.2" />
    </svg>
    <span
      v-if="label"
      class="absolute bottom-4 left-5 font-display text-lg font-bold tracking-[-0.02em] text-tone"
    >
      {{ label }}
    </span>
  </div>
</template>
