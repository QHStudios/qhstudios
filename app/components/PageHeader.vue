<script setup lang="ts">
/**
 * Page masthead for the index pages. `.qh-enter` staggers the children in on
 * load; it is a CSS animation, so the masthead is never hidden waiting for JS.
 */
defineProps<{
  eyebrow?: string
  title: string
  lead?: string
}>()
</script>

<template>
  <header class="qh-shell qh-enter pt-12 pb-4 md:pt-20 md:pb-8">
    <p v-if="eyebrow" class="qh-kicker">{{ eyebrow }}</p>

    <h1 class="qh-h1 mt-5 max-w-4xl">{{ title }}</h1>

    <p v-if="lead" class="qh-lede mt-6">{{ lead }}</p>

    <slot />
  </header>
</template>
