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

useSeoMeta({
  title: 'Work',
  description:
    'Projects and publications from QH Studios, covering federated machine learning and secure IoT fleet management.',
})

defineOgImageComponent('Studio', {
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

    <section class="qh-container pb-14">
      <div v-if="projects?.length" class="grid gap-5 md:grid-cols-2">
        <ProjectCard
          v-for="(project, i) in projects"
          :key="project.id"
          v-reveal="i"
          :project="project"
          :index="i"
        />
      </div>

      <EmptyState
        v-else
        message="No projects yet."
        hint="Add a markdown file under content/projects/"
      />
    </section>

    <section v-if="papers?.length" id="publications" class="qh-container pb-24">
      <h2 v-reveal class="text-3xl font-extrabold tracking-[-0.025em]">Publications</h2>
      <p v-reveal="1" class="mt-3 max-w-2xl leading-relaxed text-muted">
        Written work that came out of the projects above.
      </p>

      <div class="mt-8 grid gap-5">
        <PaperCard
          v-for="(paper, i) in papers"
          :key="paper.id"
          v-reveal="i"
          :paper="paper"
          :highlight-authors="founderNames"
        />
      </div>
    </section>
  </div>
</template>
