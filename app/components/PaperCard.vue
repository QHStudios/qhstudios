<script setup lang="ts">
import type { PapersCollectionItem } from '@nuxt/content'

const props = defineProps<{
  paper: PapersCollectionItem
  /** Names rendered in full ink, so studio authorship is scannable. */
  highlightAuthors?: string[]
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
  <article class="qh-card gap-0 shadow-soft">
    <div class="flex flex-wrap items-center gap-2">
      <span class="qh-pill qh-pill-accent">{{ typeLabel[paper.type ?? 'thesis'] }}</span>
      <span class="qh-pill">{{ paper.year }}</span>
      <span v-if="needsStatusBadge(paper.status)" class="qh-pill qh-pill-status">
        {{ statusLabel[paper.status ?? 'published'] }}
      </span>
    </div>

    <h3 class="mt-6 text-xl leading-snug font-extrabold tracking-[-0.02em] text-pretty">
      <NuxtLink :to="paper.path" class="qh-link">{{ paper.title }}</NuxtLink>
    </h3>

    <p class="mt-3 leading-relaxed text-muted">
      <template v-for="(author, i) in paper.authors" :key="author">
        <span :class="isHighlighted(author) ? 'font-semibold text-ink' : ''">{{ author }}</span>
        <span v-if="i < paper.authors.length - 1">, </span>
      </template>
    </p>

    <p class="mt-1.5 text-muted italic">{{ paper.venue }}</p>

    <div class="mt-6 flex flex-wrap items-center gap-2">
      <NuxtLink :to="paper.path" class="qh-btn qh-btn-primary">Read abstract</NuxtLink>
      <a
        v-for="resource in resources"
        :key="resource.label"
        :href="resource.href"
        target="_blank"
        rel="noopener noreferrer"
        class="qh-btn qh-btn-quiet"
      >
        {{ resource.label }}
      </a>
    </div>
  </article>
</template>
