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

defineOgImageComponent('Studio', {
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
    <div class="qh-container pt-6 pb-10">
      <NuxtLink to="/work#publications" class="qh-btn qh-btn-quiet -ml-3">
        <span aria-hidden="true">&larr;</span> All publications
      </NuxtLink>
    </div>

    <header class="qh-container">
      <div v-reveal class="qh-card qh-card-tint gap-6 p-8 md:p-12">
        <div class="flex flex-wrap items-center gap-2">
          <span class="qh-pill">{{ typeLabel[paper.type ?? 'thesis'] }}</span>
          <span class="qh-pill">{{ paper.year }}</span>
          <span v-if="needsStatusBadge(paper.status)" class="qh-pill qh-pill-status">
            {{ statusLabel[paper.status ?? 'published'] }}
          </span>
        </div>

        <h1
          class="max-w-4xl text-[clamp(1.625rem,4vw,2.5rem)] leading-[1.12] font-extrabold tracking-[-0.025em]"
        >
          {{ paper.title }}
        </h1>

        <div>
          <p class="qh-card-sub max-w-3xl text-lg leading-relaxed">
            {{ paper.authors.join(', ') }}
          </p>
          <p v-if="paper.institution" class="qh-card-sub mt-1">{{ paper.institution }}</p>
        </div>

        <p class="qh-card-sub italic">
          {{ paper.venue }}
          <template v-if="paper.statusNote">. {{ paper.statusNote }}</template>
        </p>

        <div v-if="resources.length" class="mt-2 flex flex-wrap gap-3">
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
            <span aria-hidden="true">&#8599;</span>
          </a>
        </div>
      </div>
    </header>

    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-14">
        <div v-reveal class="md:col-span-7 lg:col-span-8">
          <section v-if="abstractParagraphs.length">
            <h2 class="text-2xl font-extrabold tracking-[-0.02em]">Abstract</h2>
            <div class="mt-4 max-w-[66ch]">
              <p
                v-for="(para, i) in abstractParagraphs"
                :key="i"
                class="text-[1.0625rem] leading-[1.75] text-muted text-pretty"
                :class="i > 0 ? 'mt-5' : ''"
              >
                {{ para }}
              </p>
            </div>
          </section>

          <ContentRenderer :value="paper" class="qh-prose mt-14" />
        </div>

        <aside v-reveal="1" class="md:col-span-5 lg:col-span-4">
          <div class="sticky top-24 flex flex-col gap-5">
            <div v-if="needsStatusBadge(paper.status)" class="qh-card gap-2">
              <p class="font-bold">{{ statusLabel[paper.status ?? 'published'] }}</p>
              <p class="qh-card-sub text-sm leading-relaxed">
                This paper has been submitted and is not yet published. Details may change before
                it appears.
              </p>
            </div>

            <div v-if="project" class="qh-card qh-card-tint gap-3">
              <p class="font-bold">From the project</p>
              <NuxtLink :to="project.path" class="group">
                <span class="qh-link font-semibold">{{ project.title }}</span>
                <span class="qh-card-sub mt-1 block text-sm">{{ project.summary }}</span>
              </NuxtLink>
            </div>

            <div v-if="paper.tags?.length" class="qh-card gap-3 shadow-soft">
              <p class="qh-label">Topics</p>
              <div class="flex flex-wrap gap-2">
                <span v-for="tag in paper.tags ?? []" :key="tag" class="qh-pill">{{ tag }}</span>
              </div>
            </div>

            <div v-if="paper.bibtex" class="qh-card gap-3 shadow-soft">
              <div class="flex items-center justify-between gap-4">
                <p class="qh-label">Cite this</p>
                <CopyButton :value="paper.bibtex" />
              </div>
              <pre
                class="overflow-x-auto rounded-xl bg-sunken p-3 font-mono text-xs leading-relaxed text-muted"
              ><code>{{ paper.bibtex }}</code></pre>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </article>
</template>
