<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'
/* Imported, not named as a string in `:is`. A string only resolves through the
   global registry, which NuxtLink is not in at prerender time, so the card
   would ship as a literal <NuxtLink> tag. */
import { NuxtLink } from '#components'

/**
 * A project as a card: its picture, what it is, and the two or three figures
 * that make someone want to open it.
 *
 * `wide` is the lead card on a page. From `lg` up it lays out side by side,
 * with the picture taking a little over half the width.
 *
 * A project with `page: false` renders as a plain article instead of a link.
 */
const props = defineProps<{
  project: ProjectsCollectionItem
  wide?: boolean
}>()

const { statusLabel, isMoving, hasPage, trackClass } = useProject()

const status = computed(() => props.project.status ?? 'archived')
const linked = computed(() => hasPage(props.project))
const stats = computed(() => (props.project.highlights ?? []).slice(0, props.wide ? 3 : 2))
const stack = computed(() => (props.project.stack ?? []).slice(0, 5))
const more = computed(() => Math.max(0, (props.project.stack ?? []).length - 5))
</script>

<template>
  <component
    :is="linked ? NuxtLink : 'article'"
    :to="linked ? project.path : undefined"
    class="qh-card qh-card-link group flex flex-col overflow-hidden"
    :class="[trackClass(project), wide && 'lg:flex-row']"
  >
    <!--
      A plain <img>, not <NuxtImg>. The site prerenders to static files with no
      server behind them. Decorative: the card states what the project is in
      text, so the picture is hidden from assistive tech rather than described
      twice.
    -->
    <div
      class="qh-media shrink-0"
      :class="wide ? 'aspect-[16/10] lg:aspect-auto lg:min-h-[27rem] lg:w-[56%]' : 'aspect-[16/10]'"
      aria-hidden="true"
    >
      <img
        v-if="project.cover"
        :src="project.cover"
        alt=""
        loading="lazy"
        decoding="async"
        :class="wide && 'lg:absolute lg:inset-0'"
      >
      <MediaFallback v-else :label="project.kind" />
    </div>

    <div class="flex flex-1 flex-col p-6 md:p-8" :class="wide && 'lg:justify-center lg:p-11'">
      <div class="flex flex-wrap items-center gap-2">
        <span v-if="project.kind" class="qh-badge">{{ project.kind }}</span>
        <span class="qh-badge qh-badge-neutral" :class="isMoving(status) && 'qh-badge-live'">
          {{ statusLabel[status] }}
        </span>
        <span class="qh-data ml-1">{{ project.year }}</span>
      </div>

      <h3 class="mt-5 transition-colors group-hover:text-tone" :class="wide ? 'qh-h2' : 'qh-h3'">
        {{ project.title }}
      </h3>

      <p class="mt-4 text-body text-pretty" :class="wide && 'text-lg'">{{ project.summary }}</p>

      <dl v-if="stats.length" class="mt-7 grid gap-x-6 gap-y-5" :class="stats.length === 3 ? 'sm:grid-cols-3' : 'grid-cols-2'">
        <div v-for="stat in stats" :key="stat.label" class="border-t border-line pt-4">
          <dt class="sr-only">{{ stat.label }}</dt>
          <dd>
            <p class="font-display text-[1.75rem] leading-none font-bold tracking-[-0.03em] text-ink">
              {{ stat.value }}
            </p>
            <p class="qh-meta mt-2 text-pretty" aria-hidden="true">{{ stat.label }}</p>
          </dd>
        </div>
      </dl>

      <div class="mt-auto flex flex-wrap items-center gap-1.5 pt-7">
        <span v-for="tech in stack" :key="tech" class="qh-chip">{{ tech }}</span>
        <span v-if="more" class="qh-meta ml-1">+{{ more }} more</span>
      </div>
    </div>
  </component>
</template>
