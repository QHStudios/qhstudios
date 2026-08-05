<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'
import type { Accent } from '~/composables/useAccent'

const props = defineProps<{
  project: ProjectsCollectionItem
  index?: number
}>()

const { resolve, cardClass } = useAccent()

const tint = computed(() =>
  cardClass(resolve(props.project.accent as Accent | undefined, props.index ?? 0)),
)
</script>

<template>
  <NuxtLink :to="project.path" class="qh-card group justify-between gap-6" :class="tint">
    <div>
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="project.kind" class="qh-pill">{{ project.kind }}</span>
        <span class="qh-pill">{{ project.year }}</span>
      </div>

      <h3 class="mt-6 text-2xl leading-tight font-extrabold tracking-[-0.025em]">
        {{ project.title }}
      </h3>

      <p class="qh-card-sub mt-3 leading-relaxed text-pretty">
        {{ project.summary }}
      </p>
    </div>

    <div class="mt-8">
      <div v-if="project.stack?.length" class="flex flex-wrap gap-x-3 gap-y-1.5">
        <span
          v-for="tech in (project.stack ?? []).slice(0, 4)"
          :key="tech"
          class="qh-card-sub text-sm font-semibold"
        >
          {{ tech }}
        </span>
      </div>

      <span class="mt-5 inline-flex items-center gap-2 font-semibold">
        Read more
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="qh-arrow"
          aria-hidden="true"
        >
          <path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" />
        </svg>
      </span>
    </div>
  </NuxtLink>
</template>
