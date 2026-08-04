<script setup lang="ts">
import type { PeopleCollectionItem } from '@nuxt/content'

defineProps<{ person: PeopleCollectionItem }>()
</script>

<template>
  <NuxtLink
    :to="`/people/${person.slug}`"
    class="group flex flex-col border-t border-line pt-7 transition-colors hover:border-accent"
  >
    <div class="flex items-start justify-between gap-4">
      <div>
        <h3
          class="text-xl font-medium tracking-[-0.02em] transition-transform duration-300 ease-out group-hover:translate-x-1"
        >
          {{ person.name }}
        </h3>
        <p class="mt-1.5 qh-label">{{ person.role }}</p>
      </div>

      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="square"
        class="mt-1 shrink-0 text-faint transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:text-accent"
        aria-hidden="true"
      >
        <path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" />
      </svg>
    </div>

    <p class="mt-4 text-sm leading-relaxed text-muted text-pretty">
      {{ person.summary }}
    </p>

    <div v-if="person.focus?.length" class="mt-5 flex flex-wrap gap-1.5">
      <span v-for="item in person.focus ?? []" :key="item" class="qh-tag">{{ item }}</span>
    </div>
  </NuxtLink>
</template>
