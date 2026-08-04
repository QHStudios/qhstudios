<script setup lang="ts">
const route = useRoute()

const { data: paper } = await useAsyncData(`paper-${route.path}`, () =>
  queryCollection('papers').path(route.path).first(),
)

if (!paper.value) {
  throw createError({ statusCode: 404, statusMessage: 'Paper not found', fatal: true })
}

const typeLabel: Record<string, string> = {
  journal: 'Journal article',
  conference: 'Conference paper',
  workshop: 'Workshop paper',
  preprint: 'Preprint',
  thesis: 'Thesis',
  chapter: 'Book chapter',
  poster: 'Poster',
}

const resources = computed(() => {
  const p = paper.value
  if (!p) return []
  return [
    p.pdf && { label: 'Read PDF', href: p.pdf },
    p.doi && { label: 'DOI', href: p.doi.startsWith('http') ? p.doi : `https://doi.org/${p.doi}` },
    p.arxiv && {
      label: 'arXiv',
      href: p.arxiv.startsWith('http') ? p.arxiv : `https://arxiv.org/abs/${p.arxiv}`,
    },
    p.code && { label: 'Code', href: p.code },
    p.dataset && { label: 'Dataset', href: p.dataset },
  ].filter(Boolean) as { label: string; href: string }[]
})

useSeoMeta({
  title: () => paper.value?.title,
  description: () => paper.value?.abstract ?? paper.value?.venue,
  ogType: 'article',
})

defineOgImageComponent('Studio', {
  eyebrow: `${typeLabel[paper.value?.type ?? 'conference']} · ${paper.value?.year}`,
  title: paper.value?.title,
  description: paper.value?.authors.join(', '),
})

// Google Scholar reads these when indexing a publication page.
useHead({
  meta: computed(() => {
    const p = paper.value
    if (!p) return []
    return [
      { name: 'citation_title', content: p.title },
      ...p.authors.map((author) => ({ name: 'citation_author', content: author })),
      { name: 'citation_publication_date', content: String(p.year) },
      { name: 'citation_journal_title', content: p.venue },
      ...(p.doi ? [{ name: 'citation_doi', content: p.doi }] : []),
      ...(p.pdf ? [{ name: 'citation_pdf_url', content: p.pdf }] : []),
    ]
  }),
})
</script>

<template>
  <article v-if="paper">
    <header class="border-b border-line">
      <div class="qh-container pt-12 pb-14 md:pt-16 md:pb-20">
        <NuxtLink
          to="/papers"
          class="qh-link qh-label inline-flex items-center gap-2 hover:text-text"
        >
          <span aria-hidden="true">←</span> Publications
        </NuxtLink>

        <div class="mt-10 flex flex-wrap items-center gap-3">
          <span class="qh-tag">{{ typeLabel[paper.type ?? 'conference'] }}</span>
          <span class="font-mono text-xs text-faint tabular-nums">{{ paper.year }}</span>
        </div>

        <h1
          class="mt-5 max-w-4xl text-[clamp(1.875rem,4.5vw,2.875rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance"
        >
          {{ paper.title }}
        </h1>

        <p class="mt-6 max-w-3xl leading-relaxed text-muted">
          {{ paper.authors.join(', ') }}
        </p>

        <p class="mt-2 text-sm text-faint italic">{{ paper.venue }}</p>

        <div v-if="resources.length" class="mt-10 flex flex-wrap gap-3">
          <a
            v-for="(resource, i) in resources"
            :key="resource.href"
            :href="resource.href"
            target="_blank"
            rel="noopener noreferrer"
            class="qh-btn"
            :class="i === 0 && 'qh-btn-accent'"
          >
            {{ resource.label }}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </header>

    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-16">
        <div v-reveal class="md:col-span-7 lg:col-span-8">
          <section v-if="paper.abstract">
            <h2 class="qh-label">Abstract</h2>
            <p class="mt-4 max-w-[68ch] leading-relaxed text-muted text-pretty">
              {{ paper.abstract }}
            </p>
          </section>

          <ContentRenderer :value="paper" class="qh-prose mt-12" />
        </div>

        <aside class="md:col-span-4 md:col-start-9">
          <div class="sticky top-24 space-y-9">
            <div v-if="paper.tags?.length" class="border-t border-line pt-4">
              <p class="qh-label">Topics</p>
              <div class="mt-3 flex flex-wrap gap-1.5">
                <span v-for="tag in paper.tags ?? []" :key="tag" class="qh-tag">{{ tag }}</span>
              </div>
            </div>

            <div v-if="paper.bibtex" class="border-t border-line pt-4">
              <div class="flex items-center justify-between gap-4">
                <p class="qh-label">Cite</p>
                <CopyButton :value="paper.bibtex" />
              </div>
              <pre
                class="mt-3 overflow-x-auto border border-line bg-surface p-3 font-mono text-xs leading-relaxed text-muted"
              ><code>{{ paper.bibtex }}</code></pre>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </article>
</template>
