<script setup lang="ts">
import type { PapersCollectionItem } from '@nuxt/content'

/**
 * A publication as a log row. The row is not itself a link because a paper has
 * several destinations that are not interchangeable — the abstract, the PDF,
 * the DOI, the code — so they are listed rather than hidden behind one target.
 */
const props = defineProps<{
  paper: PapersCollectionItem
  /** Names rendered in full ink, so studio authorship is scannable. */
  highlightAuthors?: string[]
  /** Position in the list. Zero-padded for the gutter; omit to hide the index. */
  index?: number
}>()

const { typeLabel, statusLabel, needsStatusBadge } = usePaper()

const resources = computed(() => {
  const p = props.paper
  return [
    p.pdf && { label: 'PDF', href: p.pdf },
    p.doi && { label: 'DOI', href: p.doi.startsWith('http') ? p.doi : `https://doi.org/${p.doi}` },
    p.code && { label: 'Code', href: p.code },
  ].filter(Boolean) as { label: string; href: string }[]
})

function isHighlighted(author: string) {
  return props.highlightAuthors?.some((name) => author.includes(name))
}
</script>

<template>
  <article class="qh-row">
    <div class="qh-grid">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 md:flex-col md:items-start md:gap-2">
        <span v-if="index !== undefined" class="qh-index">
          {{ String(index).padStart(2, '0') }}
        </span>
        <span class="qh-mono">{{ paper.year }}</span>
        <span v-if="needsStatusBadge(paper.status)" class="qh-status">
          {{ statusLabel[paper.status ?? 'published'] }}
        </span>
      </div>

      <div>
        <p class="qh-mono">{{ typeLabel[paper.type ?? 'thesis'] }}</p>

        <h3 class="mt-3 max-w-3xl text-xl leading-snug font-medium tracking-[-0.025em] text-pretty">
          <NuxtLink :to="paper.path" class="qh-link transition-colors hover:text-accent">
            {{ paper.title }}
          </NuxtLink>
        </h3>

        <p class="mt-3 max-w-3xl text-muted">
          <template v-for="(author, i) in paper.authors" :key="author">
            <span :class="isHighlighted(author) ? 'font-medium text-ink' : ''">{{ author }}</span>
            <span v-if="i < paper.authors.length - 1">, </span>
          </template>
        </p>

        <p class="qh-mono-plain mt-2">{{ paper.venue }}</p>

        <!--
          Destinations as a mono list rather than a row of buttons. Four filled
          buttons of equal weight say nothing about which one you want; the
          abstract is the default read, so it leads and the rest follow it.
        -->
        <div class="qh-tags qh-mono mt-5">
          <NuxtLink :to="paper.path" class="qh-link text-ink">Read abstract</NuxtLink>
          <a
            v-for="resource in resources"
            :key="resource.label"
            :href="resource.href"
            target="_blank"
            rel="noopener noreferrer"
            class="qh-link hover:text-ink"
          >
            {{ resource.label }}
          </a>
        </div>
      </div>
    </div>
  </article>
</template>
