<script setup lang="ts">
/**
 * Key figures, at a glance. Each one is a value set large and the sentence
 * that gives it meaning, under a rule in the current tone. Every figure shown
 * here is stated again, with its context, in the body of the page.
 */
defineProps<{
  items: { value: string; label: string }[]
}>()
</script>

<template>
  <dl
    v-if="items.length"
    class="grid grid-cols-2 gap-x-6 gap-y-9 sm:gap-x-8"
    :class="items.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'"
  >
    <div v-for="item in items" :key="item.label" class="border-t-2 border-tone pt-5">
      <dt class="sr-only">{{ item.label }}</dt>
      <dd>
        <p class="qh-stat-value">{{ item.value }}</p>
        <p class="qh-stat-label" aria-hidden="true">{{ item.label }}</p>
      </dd>
    </div>
  </dl>
</template>
