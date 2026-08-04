<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'

defineProps<{
  project: ProjectsCollectionItem
  index: number
}>()

const { ordinal } = useFormat()

const statusLabel: Record<string, string> = {
  'live': 'Live',
  'in-progress': 'In progress',
  'archived': 'Archived',
  'concept': 'Concept',
}
</script>

<template>
  <NuxtLink
    :to="project.path"
    class="qh-row group grid-cols-1 gap-x-6 gap-y-3 py-7 md:grid-cols-12 md:py-8"
  >
    <div class="flex items-baseline gap-4 md:col-span-1">
      <span class="qh-label transition-colors group-hover:text-accent">
        {{ ordinal(index) }}
      </span>
    </div>

    <div class="md:col-span-6">
      <h2
        class="text-xl font-medium tracking-[-0.02em] transition-transform duration-300 ease-out group-hover:translate-x-1 md:text-2xl"
      >
        {{ project.title }}
      </h2>
      <p class="mt-2 max-w-xl text-sm leading-relaxed text-muted text-pretty">
        {{ project.summary }}
      </p>
    </div>

    <div class="flex flex-wrap items-center gap-1.5 md:col-span-3">
      <span v-for="tech in (project.stack ?? []).slice(0, 3)" :key="tech" class="qh-tag">
        {{ tech }}
      </span>
      <span v-if="(project.stack ?? []).length > 3" class="qh-label">
        +{{ (project.stack ?? []).length - 3 }}
      </span>
    </div>

    <div class="flex items-center justify-between gap-4 md:col-span-2 md:justify-end">
      <span
        v-if="project.status !== 'live'"
        class="qh-label"
        :class="project.status === 'in-progress' && 'text-accent'"
      >
        {{ statusLabel[project.status ?? 'live'] }}
      </span>

      <div class="flex items-center gap-3">
        <span class="font-mono text-sm text-muted tabular-nums">{{ project.year }}</span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="square"
          class="text-faint transition-all duration-300 ease-out group-hover:translate-x-1 group-hover:text-accent"
          aria-hidden="true"
        >
          <path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" />
        </svg>
      </div>
    </div>
  </NuxtLink>
</template>
