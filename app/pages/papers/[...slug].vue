<script setup lang="ts">
const route = useRoute()
const { typeLabel, statusLabel, statusNote, isPublished, needsStatusBadge, resources } = usePaper()

const { data: paper } = await useAsyncData(`paper-${route.path}`, () =>
  queryCollection('papers').path(route.path).first(),
)

if (!paper.value) {
  throw createError({ statusCode: 404, statusMessage: 'Paper not found', fatal: true })
}

/** The project this paper came out of, and which authors have a page here. */
const { data: related } = await useAsyncData(`paper-related-${route.path}`, async () => {
  const [project, people] = await Promise.all([
    paper.value?.project
      ? // `project` in frontmatter is a project slug; projects are served under /work.
        queryCollection('projects').path(`/work/${paper.value.project}`).first()
      : Promise.resolve(null),
    queryCollection('people').all(),
  ])
  return {
    project,
    people: people.map((p) => ({ name: p.name, slug: p.slug })),
  }
})

const project = computed(() => related.value?.project ?? null)

/** Authors in publication order, with a link for the ones who are founders. */
const authors = computed(() =>
  (paper.value?.authors ?? []).map((name) => ({
    name,
    slug: related.value?.people.find((p) => name.includes(p.name))?.slug,
  })),
)

const links = computed(() => resources(paper.value))

/**
 * A conference abstract is one paragraph by convention, and at several hundred
 * words that is a slab on screen. Blank lines in the frontmatter mark the
 * rhetorical seams and become paragraph breaks here. The wording is never
 * altered: the abstract has to stay quotable against the published version,
 * so this is whitespace only.
 */
const abstractParagraphs = computed(() =>
  (paper.value?.abstract ?? '')
    .split(/\n\s*\n|\n/)
    .map((para) => para.trim())
    .filter(Boolean),
)

/** Meta descriptions cannot hold line breaks, so flatten before truncating. */
const abstractOneLine = computed(() => abstractParagraphs.value.join(' '))

const toc = computed(() => {
  const links = paper.value?.body?.toc?.links ?? []
  return abstractParagraphs.value.length
    ? [{ id: 'abstract', text: 'Abstract', depth: 2 }, ...links]
    : links
})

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
 * Google Scholar citation tags, but only for work that appeared or has been
 * accepted. Emitting them for a submission in review would let Scholar index
 * it as a publication, which would misrepresent the record.
 */
useHead({
  meta: computed(() => {
    const p = paper.value
    if (!p || !isPublished(p.status)) return []
    return [
      { name: 'citation_title', content: p.title },
      // One tag per author, each with its own key: the head manager merges
      // meta tags that share a name, and without keys only the last author
      // would reach the page.
      ...p.authors.map((author, i) => ({
        key: `citation_author_${i}`,
        name: 'citation_author',
        content: author,
      })),
      { name: 'citation_publication_date', content: String(p.year) },
      {
        // Scholar distinguishes proceedings from journals by which tag is set.
        name:
          p.type === 'conference' || p.type === 'workshop'
            ? 'citation_conference_title'
            : 'citation_journal_title',
        content: p.venue,
      },
      ...(p.doi ? [{ name: 'citation_doi', content: p.doi }] : []),
      ...(p.pdf ? [{ name: 'citation_pdf_url', content: p.pdf }] : []),
    ]
  }),
})
</script>

<template>
  <article v-if="paper" class="qh-track-software">
    <div class="qh-progress print:hidden" aria-hidden="true" />

    <header class="qh-shell qh-enter pt-10 md:pt-14">
      <div>
        <NuxtLink to="/work#publications" class="qh-back">
          <span aria-hidden="true" class="qh-arrow-back">&larr;</span>
          Publications
        </NuxtLink>
      </div>

      <div class="mt-9 flex flex-wrap items-center gap-x-3 gap-y-2">
        <span v-if="needsStatusBadge(paper.status)" class="qh-badge qh-badge-live">
          {{ statusLabel[paper.status ?? 'published'] }}
        </span>
        <span class="qh-badge qh-badge-neutral">{{ typeLabel[paper.type ?? 'thesis'] }}</span>
        <span class="qh-data">{{ paper.venueShort ?? paper.year }}</span>
      </div>

      <h1
        class="mt-6 max-w-5xl font-display text-[clamp(1.75rem,4.2vw,3.125rem)] leading-[1.08] font-bold tracking-[-0.035em] text-balance"
      >
        {{ paper.title }}
      </h1>

      <div class="mt-8 max-w-3xl">
        <p class="text-lg text-body">
          <template v-for="(author, i) in authors" :key="author.name">
            <NuxtLink v-if="author.slug" :to="`/${author.slug}`" class="qh-link font-semibold">{{
              author.name
            }}</NuxtLink>
            <span v-else>{{ author.name }}</span>
            <span v-if="i < authors.length - 1">, </span>
          </template>
        </p>
        <p v-if="paper.institution" class="qh-meta mt-3">{{ paper.institution }}</p>
        <p class="qh-meta mt-1">
          {{ paper.venue }}<template v-if="paper.statusNote">. {{ paper.statusNote }}</template>
        </p>
      </div>

      <div v-if="links.length" class="mt-9 flex flex-wrap gap-3">
        <a
          v-for="(link, i) in links"
          :key="link.href"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          class="qh-btn"
          :class="i === 0 && 'qh-btn-primary'"
        >
          {{ link.label }}
          <span aria-hidden="true">&nearr;</span>
        </a>
      </div>
    </header>

    <!-- At a glance -->
    <section v-if="paper.highlights?.length" class="qh-shell mt-14 md:mt-20" aria-label="At a glance">
      <StatGrid :items="paper.highlights" />
    </section>

    <div class="qh-shell py-14 md:py-24">
      <div class="grid gap-x-16 gap-y-14 lg:grid-cols-12">
        <div class="min-w-0 lg:col-span-8">
          <section v-if="abstractParagraphs.length" class="qh-card p-7 md:p-10">
            <h2 id="abstract" class="qh-side-title scroll-mt-28">Abstract</h2>
            <div class="mt-5 max-w-[68ch]">
              <p
                v-for="(para, i) in abstractParagraphs"
                :key="i"
                class="text-[1.0625rem] leading-[1.75] text-body text-pretty"
                :class="i > 0 ? 'mt-5' : ''"
              >
                {{ para }}
              </p>
            </div>
          </section>

          <ContentRenderer :value="paper" class="qh-prose mt-14" />
        </div>

        <aside class="flex flex-col gap-6 lg:col-span-4">
            <!-- A caveat about the record, stated plainly. -->
            <div v-if="needsStatusBadge(paper.status)" class="qh-card p-6">
              <p class="qh-side-title">Status</p>
              <p class="mt-4">
                <span class="qh-badge qh-badge-live">
                  {{ statusLabel[paper.status ?? 'published'] }}
                </span>
              </p>
              <p class="qh-meta mt-4 text-pretty">{{ statusNote[paper.status ?? ''] }}</p>
            </div>

            <div v-if="project" class="qh-card p-6">
              <p class="qh-side-title">From the project</p>
              <NuxtLink :to="project.path" class="group mt-4 block">
                <span class="font-medium text-ink transition-colors group-hover:text-tone">
                  {{ project.title }}
                </span>
                <span class="qh-meta mt-1.5 block text-pretty">{{ project.summary }}</span>
                <span class="mt-3 inline-flex items-center gap-2 text-sm font-semibold">
                  Read the write-up
                  <span aria-hidden="true" class="qh-arrow">&rarr;</span>
                </span>
              </NuxtLink>
            </div>

            <div v-if="paper.tags?.length" class="qh-card p-6">
              <p class="qh-side-title">Topics</p>
              <div class="mt-4 flex flex-wrap gap-1.5">
                <span v-for="tag in paper.tags ?? []" :key="tag" class="qh-chip">{{ tag }}</span>
              </div>
            </div>

            <div v-if="paper.bibtex" class="qh-card p-6">
              <div class="flex items-center justify-between gap-4">
                <p class="qh-side-title">Cite this</p>
                <CopyButton :value="paper.bibtex" />
              </div>
              <pre
                class="mt-4 overflow-x-auto rounded-sm bg-sunk p-4 font-mono text-xs leading-relaxed text-body"
              ><code>{{ paper.bibtex }}</code></pre>
            </div>

            <!-- Grows to fill the rest of the column, which is what gives the
                 sticky list inside it room to travel. -->
            <div v-if="toc.length" class="hidden flex-1 lg:block">
              <PageToc :links="toc" class="sticky top-28 pt-2" />
            </div>
        </aside>
      </div>
    </div>
  </article>
</template>
