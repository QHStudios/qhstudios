<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  lead?: string
  meta?: string
}>()
</script>

<template>
  <header class="qh-container pt-10 pb-14 md:pt-16 md:pb-20">
    <p v-if="eyebrow" v-reveal="0" class="qh-pill qh-pill-accent">{{ eyebrow }}</p>

    <h1
      v-reveal="1"
      class="mt-6 max-w-4xl text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.05] font-extrabold tracking-[-0.03em]"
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

    <p v-if="meta" v-reveal="3" class="mt-6 qh-label">{{ meta }}</p>

    <slot />
  </header>
</template>
