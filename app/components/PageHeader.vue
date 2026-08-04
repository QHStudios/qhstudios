<script setup lang="ts">
/** The masthead every index and detail page opens with. */
defineProps<{
  eyebrow?: string
  title: string
  lead?: string
  /** Right-hand metadata, e.g. "12 projects". */
  meta?: string
}>()
</script>

<template>
  <header class="border-b border-line">
    <div class="qh-container pt-16 pb-12 md:pt-24 md:pb-16">
      <div v-reveal="0" class="flex items-baseline justify-between gap-6">
        <p v-if="eyebrow" class="qh-label text-accent">{{ eyebrow }}</p>
        <p v-if="meta" class="qh-label">{{ meta }}</p>
      </div>

      <h1
        v-reveal="1"
        class="mt-6 max-w-4xl text-4xl font-semibold tracking-[-0.03em] text-balance sm:text-5xl md:text-title"
      >
        {{ title }}
      </h1>

      <p
        v-if="lead"
        v-reveal="2"
        class="mt-6 max-w-2xl text-lg leading-relaxed text-muted text-pretty"
      >
        {{ lead }}
      </p>

      <slot />
    </div>
  </header>
</template>
