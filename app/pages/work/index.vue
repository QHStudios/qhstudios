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

const { splitLog } = useProject()
const upcoming = computed(() => splitLog(projects.value).upcoming)
const logEntries = computed(() => splitLog(projects.value).logEntries)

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
      lead="Two engineering projects and the research they produced. Each one started as a university project and ended somewhere more interesting."
    />

    <section class="qh-shell">
      <SectionHead title="Projects" />

      <div v-if="projects?.length">
        <ProjectCard v-for="project in upcoming" :key="project.id" :project="project" />

        <ProjectCard
          v-for="(project, i) in logEntries"
          :key="project.id"
          :project="project"
          :index="i + 1"
        />
      </div>

      <EmptyState
        v-else
        message="No projects yet."
        hint="Add a markdown file under content/projects/"
      />
    </section>

    <section v-if="papers?.length" id="publications" class="qh-shell pb-8">
      <SectionHead title="Publications">
        Written work that came out of the projects above.
      </SectionHead>

      <PaperCard
        v-for="(paper, i) in papers"
        :key="paper.id"
        :paper="paper"
        :index="i + 1"
        :highlight-authors="founderNames"
      />
    </section>
  </div>
</template>
