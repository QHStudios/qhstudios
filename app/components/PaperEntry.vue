<script setup lang="ts">
import type { PapersCollectionItem } from '@nuxt/content'

const props = defineProps<{
  paper: PapersCollectionItem
  index: number
  /** Names rendered in accent, so studio authorship is scannable. */
  highlightAuthors?: string[]
}>()

const { ordinal } = useFormat()

const showBibtex = ref(false)

const typeLabel: Record<string, string> = {
  journal: 'Journal',
  conference: 'Conference',
  workshop: 'Workshop',
  preprint: 'Preprint',
  thesis: 'Thesis',
  chapter: 'Chapter',
  poster: 'Poster',
}

/** Outbound resources, in the order a reader is most likely to want them. */
const resources = computed(() => {
  const p = props.paper
  return [
    p.pdf && { label: 'PDF', href: p.pdf },
    p.doi && { label: 'DOI', href: p.doi.startsWith('http') ? p.doi : `https://doi.org/${p.doi}` },
    p.arxiv && {
      label: 'arXiv',
      href: p.arxiv.startsWith('http') ? p.arxiv : `https://arxiv.org/abs/${p.arxiv}`,
    },
    p.code && { label: 'Code', href: p.code },
    p.dataset && { label: 'Data', href: p.dataset },
  ].filter(Boolean) as { label: string; href: string }[]
})

function isHighlighted(author: string) {
  return props.highlightAuthors?.some((name) => author.includes(name))
}
</script>

<template>
  <article class="qh-row grid-cols-1 gap-x-6 gap-y-4 py-8 md:grid-cols-12">
    <div class="md:col-span-1">
      <span class="qh-label">{{ ordinal(index) }}</span>
    </div>

    <div class="md:col-span-8">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span class="qh-tag">{{ typeLabel[paper.type ?? 'conference'] }}</span>
        <span class="font-mono text-xs text-faint tabular-nums">{{ paper.year }}</span>
      </div>

      <h2 class="mt-3 text-lg leading-snug font-medium tracking-[-0.015em] text-pretty md:text-xl">
        <NuxtLink :to="paper.path" class="qh-link">{{ paper.title }}</NuxtLink>
      </h2>

      <p class="mt-2.5 text-sm leading-relaxed text-muted">
        <template v-for="(author, i) in paper.authors" :key="author">
          <span :class="isHighlighted(author) ? 'font-medium text-text' : ''">{{ author }}</span>
          <span v-if="i < paper.authors.length - 1">, </span>
        </template>
      </p>

      <p class="mt-1.5 text-sm text-faint italic">
        {{ paper.venue }}
      </p>

      <div class="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <a
          v-for="resource in resources"
          :key="resource.label"
          :href="resource.href"
          target="_blank"
          rel="noopener noreferrer"
          class="qh-link font-mono text-[0.6875rem] tracking-[0.06em] text-muted uppercase hover:text-text"
        >
          {{ resource.label }} ↗
        </a>

        <button
          v-if="paper.bibtex"
          type="button"
          class="font-mono text-[0.6875rem] tracking-[0.06em] uppercase transition-colors"
          :class="showBibtex ? 'text-accent' : 'text-muted hover:text-text'"
          :aria-expanded="showBibtex"
          @click="showBibtex = !showBibtex"
        >
          BibTeX {{ showBibtex ? '−' : '+' }}
        </button>
      </div>

      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0"
      >
        <div v-if="showBibtex && paper.bibtex" class="mt-4 border border-line bg-surface">
          <div class="flex items-center justify-between border-b border-line px-3 py-2">
            <span class="qh-label">BibTeX</span>
            <CopyButton :value="paper.bibtex" />
          </div>
          <pre
            class="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-muted"
          ><code>{{ paper.bibtex }}</code></pre>
        </div>
      </Transition>
    </div>

    <div class="flex flex-wrap gap-1.5 md:col-span-3 md:justify-end">
      <span v-for="tag in (paper.tags ?? []).slice(0, 3)" :key="tag" class="qh-tag">{{ tag }}</span>
    </div>
  </article>
</template>
