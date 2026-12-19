<script setup lang="ts">
const [{ data: projects }, { data: papers }, { data: people }] = await Promise.all([
  useAsyncData('work-projects', () =>
    queryCollection('projects')
      .where('draft', '=', false)
      .order('year', 'DESC')
      .order('weight', 'ASC')
      .all(),
  ),
  useAsyncData('work-papers', () =>
    queryCollection('papers').where('draft', '=', false).order('year', 'DESC').all(),
  ),
  useAsyncData('work-people', () => queryCollection('people').all()),
])

const founderNames = computed(() => (people.value ?? []).map((p) => p.name))

const { orderForDisplay, hasWideLead } = useProject()
const ordered = computed(() => orderForDisplay(projects.value))
const leadWide = computed(() => hasWideLead(ordered.value.length))

useSeoMeta({
  title: 'Work',
  description:
    'Projects and publications from QH Studios, covering federated machine learning and secure IoT fleet management.',
})

defineOgImage('Studio', {
  eyebrow: 'Work',
  title: 'What we have built.',
  description: 'Projects and the research that came out of them.',
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Work"
      title="What we have built, and what we found out."
      lead="Engineering projects and the research they produced. Each one started as a university project and ended somewhere more interesting."
    />

    <section class="qh-shell qh-section-tight">
      <div v-if="ordered.length" class="grid gap-6 md:grid-cols-2">
        <ProjectCard
          v-for="(project, i) in ordered"
          :key="project.id"
          :project="project"
          :wide="leadWide && i === 0"
          :class="leadWide && i === 0 ? 'md:col-span-2' : i > 1 && 'qh-reveal'"
        />
      </div>

      <EmptyState
        v-else
        message="No projects yet."
        hint="Add a markdown file under content/projects/"
      />
    </section>

    <section v-if="papers?.length" id="publications" class="qh-shell qh-section-tight scroll-mt-24">
      <SectionIntro kicker="Publications" title="Written work that came out of the projects." />

      <div class="mt-12 grid gap-6">
        <PaperCard
          v-for="paper in papers"
          :key="paper.id"
          :paper="paper"
          :highlight-authors="founderNames"
          class="qh-reveal"
        />
      </div>
    </section>

    <ContactPanel />
  </div>
</template>
