<script setup lang="ts">
import type { PapersCollectionItem } from '@nuxt/content'

/**
 * A publication as the page's one dark panel.
 *
 * The panel is not itself a link, because a paper has several destinations
 * that are not interchangeable: its page here, the PDF, the DOI, the
 * replication package. They are listed as buttons, with the page first.
 */
const props = defineProps<{
  paper: PapersCollectionItem
  /** Names rendered in full ink, so studio authorship is scannable. */
  highlightAuthors?: string[]
}>()

const { typeLabel, statusLabel, needsStatusBadge, resources } = usePaper()

const links = computed(() => resources(props.paper))

function isHighlighted(author: string) {
  return props.highlightAuthors?.some((name) => author.includes(name))
}
</script>

<template>
  <article class="qh-inverse qh-track-software p-7 md:p-12 lg:p-14">
    <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span v-if="needsStatusBadge(paper.status)" class="qh-badge qh-badge-live">
        {{ statusLabel[paper.status ?? 'published'] }}
      </span>
      <span class="qh-meta">
        {{ typeLabel[paper.type ?? 'thesis'] }}, {{ paper.venueShort ?? paper.year }}
      </span>
    </div>

    <h3
      class="mt-6 max-w-4xl font-display text-[clamp(1.5rem,3.1vw,2.375rem)] leading-[1.12] font-bold tracking-[-0.03em] text-balance"
    >
      <NuxtLink :to="paper.path" class="transition-colors hover:text-tone">
        {{ paper.title }}
      </NuxtLink>
    </h3>

    <p class="mt-6 max-w-3xl text-soft">
      <template v-for="(author, i) in paper.authors" :key="author">
        <span :class="isHighlighted(author) ? 'font-semibold text-ink' : ''">{{ author }}</span>
        <span v-if="i < paper.authors.length - 1">, </span>
      </template>
    </p>

    <dl
      v-if="paper.highlights?.length"
      class="mt-10 grid gap-x-8 gap-y-8 border-t border-line pt-9 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div v-for="item in paper.highlights" :key="item.label">
        <dt class="sr-only">{{ item.label }}</dt>
        <dd>
          <p class="qh-stat-value text-tone">{{ item.value }}</p>
          <p class="qh-stat-label" aria-hidden="true">{{ item.label }}</p>
        </dd>
      </div>
    </dl>

    <div class="mt-10 flex flex-wrap gap-3">
      <NuxtLink :to="paper.path" class="qh-btn qh-btn-primary group">
        Read about the paper
        <span aria-hidden="true" class="qh-arrow">&rarr;</span>
      </NuxtLink>
      <a
        v-for="link in links"
        :key="link.href"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        class="qh-btn"
      >
        {{ link.label }}
      </a>
    </div>
  </article>
</template>
