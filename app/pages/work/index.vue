<script setup lang="ts">
const { data: projects } = await useAsyncData('work-index', () =>
  queryCollection('projects')
    .where('draft', '=', false)
    .order('year', 'DESC')
    .order('weight', 'ASC')
    .all(),
)

const activeTag = ref<string | null>(null)

/** Tags ordered by frequency, so the most useful filters come first. */
const tags = computed(() => {
  const counts = new Map<string, number>()
  for (const project of projects.value ?? []) {
    for (const tag of project.tags ?? []) counts.set(tag, (counts.get(tag) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t)
})

const filtered = computed(() =>
  activeTag.value
    ? (projects.value ?? []).filter((p) => (p.tags ?? []).includes(activeTag.value!))
    : (projects.value ?? []),
)

/** Group into year buckets for the editorial year rules. */
const byYear = computed(() => {
  const groups = new Map<number, typeof filtered.value>()
  for (const project of filtered.value) {
    const bucket = groups.get(project.year) ?? []
    bucket.push(project)
    groups.set(project.year, bucket)
  }
  return [...groups.entries()].sort((a, b) => b[0] - a[0])
})

useSeoMeta({
  title: 'Work',
  description:
    'Selected projects from QH Studios — systems engineering, applied machine learning and interface design.',
})

defineOgImageComponent('Studio', {
  eyebrow: 'Work',
  title: 'Things we have designed, built and shipped.',
  description: 'A working index of studio projects.',
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Work"
      title="Things we have designed, built and shipped."
      lead="A working index of studio projects. Each entry covers the problem, the approach and what we learned building it."
      :meta="`${projects?.length ?? 0} projects`"
    >
      <div v-if="tags.length" class="mt-10">
        <TagFilter v-model="activeTag" :tags="tags" />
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
            <ProjectRow
              v-for="(project, i) in group"
              :key="project.id"
              v-reveal="i"
              :project="project"
              :index="i"
            />
            <div class="border-t border-line" />
          </div>
        </section>
      </template>

      <EmptyState
        v-else
        :message="activeTag ? `No projects tagged “${activeTag}”.` : 'No projects yet.'"
        hint="Add a markdown file under content/projects/"
      />
    </div>
  </div>
</template>
