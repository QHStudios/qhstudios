<script setup lang="ts">
const { studio } = useAppConfig()

const [{ data: projects }, { data: papers }, { data: people }] = await Promise.all([
  useAsyncData('home-projects', () =>
    queryCollection('projects')
      .where('draft', '=', false)
      .order('year', 'DESC')
      .order('weight', 'ASC')
      .all(),
  ),
  useAsyncData('home-papers', () =>
    queryCollection('papers').where('draft', '=', false).order('year', 'DESC').all(),
  ),
  useAsyncData('home-people', () => queryCollection('people').order('weight', 'ASC').all()),
])

const founderNames = computed(() => (people.value ?? []).map((p) => p.name))

useSeoMeta({
  title: 'QH Studios',
  description: studio.description,
  ogTitle: `${studio.name}, ${studio.tagline}`,
  ogDescription: studio.description,
})

defineOgImageComponent('Studio', {
  eyebrow: `${studio.location}, since ${studio.founded}`,
  title: 'Two software engineers building and publishing.',
  description: studio.description,
})
</script>

<template>
  <div>
    <!-- Hero -->
    <section class="qh-container pt-8 pb-16 md:pt-14 md:pb-24">
      <div class="grid items-end gap-10 md:grid-cols-12">
        <div class="md:col-span-8">
          <p v-reveal="0" class="qh-pill qh-pill-accent">
            {{ studio.location }}, since {{ studio.founded }}
          </p>

          <h1
            v-reveal="1"
            class="mt-7 text-[clamp(2.5rem,7.5vw,4.75rem)] leading-[1.02] font-extrabold tracking-[-0.035em]"
          >
            We build software,<br class="hidden sm:block" />
            then write up
            <span class="text-accent">what we learned.</span>
          </h1>

          <p v-reveal="2" class="mt-7 max-w-xl text-lg leading-relaxed text-muted text-pretty">
            QH Studios is Magnus Quist and Rasmus Helleberg Eriksen, two software engineers working
            across distributed systems, machine learning and connected devices.
          </p>

          <div v-reveal="3" class="mt-9 flex flex-wrap gap-3">
            <NuxtLink to="/work" class="qh-btn qh-btn-primary">
              See our work
              <span aria-hidden="true">&rarr;</span>
            </NuxtLink>
            <NuxtLink to="/about" class="qh-btn">About the studio</NuxtLink>
          </div>
        </div>

        <div v-reveal="4" class="md:col-span-4">
          <div class="qh-card qh-card-sky gap-5">
            <div>
              <p class="text-5xl font-extrabold tracking-tight">
                <CountUp :value="projects?.length ?? 0" />
              </p>
              <p class="qh-card-sub mt-1 font-semibold">Projects shipped</p>
            </div>
            <div class="border-t border-current/15 pt-5">
              <p class="text-5xl font-extrabold tracking-tight">
                <CountUp :value="papers?.length ?? 0" />
              </p>
              <p class="qh-card-sub mt-1 font-semibold">Papers published</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Work -->
    <section class="qh-container py-8 md:py-12">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <h2 v-reveal class="text-3xl font-extrabold tracking-[-0.025em]">Selected work</h2>
        <NuxtLink to="/work" class="qh-link font-semibold text-muted hover:text-ink">
          All work &rarr;
        </NuxtLink>
      </div>

      <div v-if="projects?.length" class="mt-8 grid gap-5 md:grid-cols-2">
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

    <!-- Papers -->
    <section v-if="papers?.length" class="qh-container py-8 md:py-12">
      <h2 v-reveal class="text-3xl font-extrabold tracking-[-0.025em]">Publications</h2>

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

    <!-- Founders -->
    <section v-if="people?.length" class="qh-container py-8 md:py-12">
      <h2 v-reveal class="text-3xl font-extrabold tracking-[-0.025em]">The two of us</h2>

      <div class="mt-8 grid gap-5 md:grid-cols-2">
        <PersonCard
          v-for="(person, i) in people"
          :key="person.id"
          v-reveal="i"
          :person="person"
          :index="i + 1"
        />
      </div>
    </section>

    <!-- Contact -->
    <section class="qh-container py-12 md:py-16">
      <div v-reveal class="qh-card qh-card-apricot items-start gap-6 p-10 md:p-14">
        <h2 class="max-w-2xl text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-extrabold tracking-[-0.03em]">
          Got something worth building?
        </h2>
        <p class="qh-card-sub max-w-lg text-lg leading-relaxed">
          We take on a small number of projects a year. Tell us what you are working on.
        </p>
        <a :href="`mailto:${studio.email}`" class="qh-btn qh-btn-primary">
          {{ studio.email }}
        </a>
      </div>
    </section>
  </div>
</template>
