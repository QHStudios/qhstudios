<script setup lang="ts">
import type { PeopleCollectionItem } from '@nuxt/content'

/**
 * A founder as a log row.
 *
 * There is deliberately no initials-in-a-circle fallback anymore. These are two
 * named people with a page each; a generated "MQ" disc where a face should be
 * is the same signal as a stock avatar service, and it made a real person look
 * like placeholder data. When there is no photograph the name simply carries
 * the row, which is what a name is for.
 */
defineProps<{
  person: PeopleCollectionItem
  /** Position in the list. Zero-padded for the gutter; omit to hide the index. */
  index?: number
}>()
</script>

<template>
  <NuxtLink :to="`/${person.slug}`" class="qh-row">
    <div class="qh-grid">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 md:flex-col md:items-start">
        <span v-if="index !== undefined" class="qh-index">
          {{ String(index).padStart(2, '0') }}
        </span>
        <NuxtImg
          v-if="person.avatar"
          :src="person.avatar"
          :alt="person.name"
          class="aspect-square w-16 object-cover md:w-full"
          format="webp"
          sizes="120px"
        />
      </div>

      <div>
        <p class="qh-mono">{{ person.role }}</p>

        <h3 class="qh-row-title mt-3">{{ person.name }}</h3>

        <p class="mt-4 max-w-2xl text-muted text-pretty">{{ person.summary }}</p>

        <div v-if="person.focus?.length" class="qh-tags qh-mono mt-5">
          <span v-for="item in person.focus ?? []" :key="item">{{ item }}</span>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>
