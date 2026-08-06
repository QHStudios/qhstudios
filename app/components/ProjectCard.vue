<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'
/* Imported, not named as a string in `:is`. See the note in HeroLog.vue: a
   string only resolves through the global registry, which NuxtLink is not in
   at prerender time, so the row would ship as a literal <NuxtLink> tag. */
import { NuxtLink } from '#components'

/**
 * One entry in the build log. Was a rounded card in a two-up grid; a row lets
 * the title run at display size, puts the metadata in a gutter that lines up
 * with every other list on the site, and stops projects, papers and people
 * from all looking like the same object.
 *
 * A row with `page: false` in its frontmatter renders as plain text instead of
 * a link, with a dashed rule and NEXT in the index column. That is how an
 * announced-but-unbuilt project appears in the log without pretending to be a
 * finished one.
 *
 * A project with a `cover` gets it bled off the right edge and faded into the
 * row. See `.qh-row-media` for why it is a wash rather than a thumbnail.
 */
const props = defineProps<{
  project: ProjectsCollectionItem
  /** Position in the log. Zero-padded for the gutter; omit to hide the index. */
  index?: number
}>()

const { statusLabel, isActive, isUpcoming, hasPage } = useProject()

const status = computed(() => props.project.status ?? 'archived')
const linked = computed(() => hasPage(props.project))
const cover = computed(() => props.project.cover)
</script>

<template>
  <component
    :is="linked ? NuxtLink : 'div'"
    :to="linked ? project.path : undefined"
    class="qh-row"
    :class="[!linked && 'qh-row-open', cover && 'qh-row-has-media']"
  >
    <!--
      The span is the frame and the img is the picture: the frame clips, so the
      picture can scale under the pointer without escaping into the rows above
      and below. See `.qh-row-media`.

      A plain <img>, not <NuxtImg>. The site prerenders to static files with no
      server behind them, and the default image provider rewrites sources to
      /_ipx/… URLs that need one — so an optimised image here would be a broken
      image in production. Decorative: the row states what the project is in
      text, so the picture is hidden from assistive tech rather than described
      twice.
    -->
    <span v-if="cover" class="qh-row-media" aria-hidden="true">
      <img :src="cover" alt="" loading="lazy" decoding="async">
    </span>

    <div class="qh-grid">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 md:flex-col md:items-start md:gap-2">
        <!-- An unbuilt entry has no place in the numbering: the log counts
             what was finished, and reserving 01 for something that does not
             exist yet renumbers every real entry under it. -->
        <span v-if="isUpcoming(status)" class="qh-index">Next</span>
        <span v-else-if="index !== undefined" class="qh-index">
          {{ String(index).padStart(2, '0') }}
        </span>

        <span class="qh-mono">{{ project.year }}</span>

        <span
          class="qh-status"
          :class="[
            isActive(status) && 'qh-status-active',
            isUpcoming(status) && 'qh-status-upcoming',
          ]"
        >
          {{ statusLabel[status] }}
        </span>
      </div>

      <div>
        <p v-if="project.kind" class="qh-mono">{{ project.kind }}</p>

        <h3 class="qh-row-title" :class="project.kind ? 'mt-3' : ''">
          {{ project.title }}
        </h3>

        <p class="mt-4 max-w-2xl text-muted text-pretty">{{ project.summary }}</p>

        <div v-if="project.stack?.length" class="qh-tags qh-mono mt-5">
          <span v-for="tech in project.stack ?? []" :key="tech">{{ tech }}</span>
        </div>
      </div>
    </div>
  </component>
</template>
