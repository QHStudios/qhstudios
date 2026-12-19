<script setup lang="ts">
/**
 * The opening of a section: a kicker, a title, an optional sentence, and an
 * optional link to the full index on the right.
 */
defineProps<{
  kicker?: string
  title: string
  to?: string
  toLabel?: string
}>()
</script>

<template>
  <div class="qh-reveal flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
    <div class="max-w-3xl">
      <p v-if="kicker" class="qh-kicker">{{ kicker }}</p>
      <h2 class="qh-h2" :class="kicker && 'mt-4'">{{ title }}</h2>
      <p v-if="$slots.default" class="qh-lede mt-5">
        <slot />
      </p>
    </div>

    <NuxtLink v-if="to" :to="to" class="qh-btn group shrink-0">
      {{ toLabel }}
      <span aria-hidden="true" class="qh-arrow">&rarr;</span>
    </NuxtLink>
  </div>
</template>
