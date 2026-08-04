<script setup lang="ts">
const [{ data: papers }, { data: people }] = await Promise.all([
  useAsyncData('papers-index', () =>
    queryCollection('papers').where('draft', '=', false).order('year', 'DESC').all(),
  ),
  useAsyncData('papers-people', () => queryCollection('people').all()),
])

const activeTag = ref<string | null>(null)

const founderNames = computed(() => (people.value ?? []).map((p) => p.name))

const tags = computed(() => {
  const counts = new Map<string, number>()
  for (const paper of papers.value ?? []) {
    for (const tag of paper.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t)
})

const filtered = computed(() =>
  activeTag.value
    ? (papers.value ?? []).filter((p) => (p.tags ?? []).includes(activeTag.value!))
    : (papers.value ?? []),
)

const byYear = computed(() => {
  const groups = new Map<number, typeof filtered.value>()
  for (const paper of filtered.value) {
    const bucket = groups.get(paper.year) ?? []
    bucket.push(paper)
    groups.set(paper.year, bucket)
  }
  return [...groups.entries()].sort((a, b) => b[0] - a[0])
})

/** One BibTeX blob for the whole list — handy for anyone citing several. */
const allBibtex = computed(() =>
  filtered.value
    .map((p) => p.bibtex)
    .filter(Boolean)
    .join('\n\n'),
)

useSeoMeta({
  title: 'Publications',
  description: 'Peer-reviewed papers, preprints and theses published by QH Studios.',
})

defineOgImageComponent('Studio', {
  eyebrow: 'Publications',
  title: 'Papers, preprints and theses.',
  description: 'Research output from the studio and its founders.',
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Publications"
      title="Papers, preprints and theses."
      lead="Research output from the studio and its founders. Every entry links to the PDF, DOI and, where the work allows it, the code and data."
      :meta="`${papers?.length ?? 0} publications`"
    >
      <div v-if="tags.length" class="mt-10 flex flex-wrap items-center gap-6">
        <TagFilter v-model="activeTag" :tags="tags" />
        <CopyButton
          v-if="allBibtex"
          :value="allBibtex"
          label="Copy all BibTeX"
          copied-label="BibTeX copied"
        />
      </div>
    </PageHeader>

    <div class="qh-container pb-24">
      <template v-if="filtered.length">
        <section v-for="[year, group] in byYear" :key="year" class="pt-12 first:pt-8">
          <div class="flex items-baseline gap-6">
            <h2 class="font-mono text-sm text-faint tabular-nums">{{ year }}</h2>
            <span class="h-px flex-1 bg-line" aria-hidden="true" />
            <span class="qh-label">{{ group.length }}</span>
          </div>

          <div class="mt-2">
            <PaperEntry
              v-for="(paper, i) in group"
              :key="paper.id"
              v-reveal="i"
              :paper="paper"
              :index="i"
              :highlight-authors="founderNames"
            />
            <div class="border-t border-line" />
          </div>
        </section>
      </template>

      <EmptyState
        v-else
        :message="activeTag ? `No papers tagged “${activeTag}”.` : 'No publications yet.'"
        hint="Add a markdown file under content/papers/"
      />
    </div>
  </div>
</template>
