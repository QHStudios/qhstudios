<script setup lang="ts">
const route = useRoute()
const { typeLabel, statusLabel, isPublished, needsStatusBadge } = usePaper()

const { data: paper } = await useAsyncData(`paper-${route.path}`, () =>
  queryCollection('papers').path(route.path).first(),
)

if (!paper.value) {
  throw createError({ statusCode: 404, statusMessage: 'Paper not found', fatal: true })
}

/** The project this paper came out of, if it names one. */
const { data: project } = await useAsyncData(`paper-project-${route.path}`, () =>
  paper.value?.project
    ? // `project` in frontmatter is a project slug; projects are served under /work.
      queryCollection('projects').path(`/work/${paper.value.project}`).first()
    : Promise.resolve(null),
)

const resources = computed(() => {
  const p = paper.value
  if (!p) return []
  return [
    p.pdf && { label: 'Read the PDF', href: p.pdf },
    p.doi && { label: 'DOI', href: p.doi.startsWith('http') ? p.doi : `https://doi.org/${p.doi}` },
    p.arxiv && {
      label: 'arXiv',
      href: p.arxiv.startsWith('http') ? p.arxiv : `https://arxiv.org/abs/${p.arxiv}`,
    },
    p.code && { label: 'Code', href: p.code },
    p.dataset && { label: 'Dataset', href: p.dataset },
  ].filter(Boolean) as { label: string; href: string }[]
})

/**
 * A conference abstract is one paragraph by convention, and at 800 words that
 * is an unreadable slab on screen. Blank lines in the frontmatter mark the
 * rhetorical seams (problem, system, evaluation, findings) and become paragraph
 * breaks here. The wording is never altered: the abstract has to stay quotable
 * against the submitted version, so this is whitespace only.
 */
const abstractParagraphs = computed(() =>
  (paper.value?.abstract ?? '')
    .split(/\n\s*\n|\n/)
    .map((para) => para.trim())
    .filter(Boolean),
)

/** Meta descriptions cannot hold line breaks, so flatten before truncating. */
const abstractOneLine = computed(() => abstractParagraphs.value.join(' '))

useSeoMeta({
  title: () => paper.value?.title,
  description: () => abstractOneLine.value.slice(0, 300) || paper.value?.venue,
  ogType: 'article',
})

defineOgImage('Studio', {
  eyebrow: needsStatusBadge(paper.value?.status)
    ? `${statusLabel[paper.value?.status ?? 'published']}, ${paper.value?.venueShort ?? paper.value?.year}`
    : `${typeLabel[paper.value?.type ?? 'thesis']}, ${paper.value?.year}`,
  title: paper.value?.title,
  description: paper.value?.authors.join(', '),
})

/**
 * Google Scholar citation tags, but only for work that actually appeared.
 * Emitting them for a submission in review would let Scholar index it as a
 * publication, which would misrepresent the record.
 */
useHead({
  meta: computed(() => {
    const p = paper.value
    if (!p || !isPublished(p.status)) return []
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
    <div class="qh-shell pt-8">
      <NuxtLink to="/work#publications" class="qh-mono qh-link hover:text-ink">
        Publications index
      </NuxtLink>
    </div>

    <header class="qh-shell qh-enter pt-10 pb-14 md:pt-14 md:pb-20">
      <div class="qh-tags qh-mono">
        <span>{{ typeLabel[paper.type ?? 'thesis'] }}</span>
        <span>{{ paper.year }}</span>
      </div>

      <h1 class="qh-display mt-6 max-w-4xl text-[clamp(1.75rem,4.5vw,3rem)] leading-[1.06]">
        {{ paper.title }}
      </h1>

      <div class="mt-8 max-w-3xl">
        <p class="text-lg text-muted">{{ paper.authors.join(', ') }}</p>
        <p v-if="paper.institution" class="mt-1 text-muted">{{ paper.institution }}</p>
        <p class="qh-mono-plain mt-3">
          {{ paper.venue }}
          <template v-if="paper.statusNote">. {{ paper.statusNote }}</template>
        </p>
      </div>

      <div v-if="resources.length" class="mt-10 flex flex-wrap gap-3">
        <a
          v-for="(resource, i) in resources"
          :key="resource.href"
          :href="resource.href"
          target="_blank"
          rel="noopener noreferrer"
          class="qh-btn"
          :class="i === 0 && 'qh-btn-primary'"
        >
          {{ resource.label }}
        </a>
      </div>
    </header>

    <hr class="qh-rule qh-rule-strong" />

    <div class="qh-shell py-14 md:py-20">
      <div class="grid gap-14 md:grid-cols-12 md:gap-16">
        <div class="md:col-span-7 lg:col-span-8">
          <section v-if="abstractParagraphs.length">
            <h2 class="qh-mono border-b border-line-strong pb-3">Abstract</h2>
            <div class="mt-6 max-w-[68ch]">
              <p
                v-for="(para, i) in abstractParagraphs"
                :key="i"
                class="text-[1.0625rem] leading-[1.7] text-muted text-pretty"
                :class="i > 0 ? 'mt-5' : ''"
              >
                {{ para }}
              </p>
            </div>
          </section>

          <ContentRenderer :value="paper" class="qh-prose mt-14" />
        </div>

        <aside class="md:col-span-5 lg:col-span-4">
          <div class="sticky top-24 flex flex-col gap-10">
            <!--
              A caveat, set as one. Under review is a fact about the record, so
              it stays plain text against a rule rather than becoming a tinted
              warning panel.
            -->
            <div v-if="needsStatusBadge(paper.status)">
              <p class="qh-mono border-b border-line-strong pb-3">Status</p>
              <p class="mt-4">
                <span class="qh-status">{{ statusLabel[paper.status ?? 'published'] }}</span>
              </p>
              <p class="mt-4 text-sm text-muted">
                This paper has been submitted and is not yet published. Details may change before
                it appears.
              </p>
            </div>

            <div v-if="project">
              <p class="qh-mono border-b border-line-strong pb-3">From the project</p>
              <NuxtLink :to="project.path" class="mt-4 block">
                <span class="qh-link hover:text-accent">{{ project.title }}</span>
                <span class="mt-1 block text-sm text-muted">{{ project.summary }}</span>
              </NuxtLink>
            </div>

            <div v-if="paper.tags?.length">
              <p class="qh-mono border-b border-line-strong pb-3">Topics</p>
              <div class="qh-tags qh-mono mt-4 text-muted">
                <span v-for="tag in paper.tags ?? []" :key="tag">{{ tag }}</span>
              </div>
            </div>

            <div v-if="paper.bibtex">
              <div class="flex items-center justify-between gap-4 border-b border-line-strong pb-3">
                <p class="qh-mono">Cite this</p>
                <CopyButton :value="paper.bibtex" />
              </div>
              <pre
                class="mt-4 overflow-x-auto bg-sunken p-4 font-mono text-xs leading-relaxed text-muted"
              ><code>{{ paper.bibtex }}</code></pre>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </article>
</template>
