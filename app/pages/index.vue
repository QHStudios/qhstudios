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
    <!--
      One column and a lot of air. The hero has held a stat card and a diagram
      at various points; both made it look busier than a two-person studio needs
      to. Type and whitespace carry it now.
    -->
    <section class="qh-container pt-12 pb-20 md:pt-20 md:pb-28">
      <div class="max-w-4xl">
        <p v-reveal="0" class="qh-pill qh-pill-accent">
          {{ studio.location }}, since {{ studio.founded }}
        </p>

        <h1
          v-reveal="1"
          class="mt-8 text-[clamp(2.75rem,8vw,5.25rem)] leading-[1.04] font-extrabold tracking-[-0.035em]"
        >
          We build software,<br class="hidden sm:block" />
          and we <span class="text-accent">show our work.</span>
        </h1>

        <p v-reveal="2" class="mt-8 max-w-2xl text-xl leading-relaxed text-muted text-pretty">
          Magnus and Rasmus, two engineers in Denmark. This is what we have been building on our own
          time, and what we found out doing it.
        </p>

        <div v-reveal="3" class="mt-10 flex flex-wrap gap-3">
          <NuxtLink to="/work" class="qh-btn qh-btn-primary">
            See our work
            <span aria-hidden="true">&rarr;</span>
          </NuxtLink>
          <NuxtLink to="/about" class="qh-btn">About the studio</NuxtLink>
        </div>
      </div>
    </section>

    <!--
      Positions, not a service list. Set as an index, so the design does the
      work that a row of statistics used to do badly.
    -->
    <section class="qh-container pb-16 md:pb-24">
      <div v-reveal class="grid gap-x-10 gap-y-9 border-t border-line pt-9 sm:grid-cols-3">
        <div v-for="(area, i) in studio.practice" :key="area.title">
          <p class="font-mono text-sm font-medium tabular-nums text-accent">
            {{ String(i + 1).padStart(2, '0') }}
          </p>
          <h2 class="mt-3 text-xl font-extrabold tracking-[-0.02em] text-pretty">
            {{ area.title }}
          </h2>
          <p class="mt-2 leading-relaxed text-muted text-pretty">{{ area.body }}</p>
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
      <h2 v-reveal class="text-3xl font-extrabold tracking-[-0.025em]">Research</h2>
      <p v-reveal="1" class="mt-3 max-w-2xl leading-relaxed text-muted text-pretty">
        Everything we finish gets written up, including the parts that did not work.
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

    <!-- Founders -->
    <section v-if="people?.length" class="qh-container py-8 md:py-12">
      <h2 v-reveal class="text-3xl font-extrabold tracking-[-0.025em]">The two of us</h2>

      <div class="mt-8 grid gap-5 md:grid-cols-2">
        <PersonCard
          v-for="(person, i) in people"
          :key="person.id"
          v-reveal="i"
          :person="person"
        />
      </div>
    </section>

    <!--
      An invitation to ask, not a pitch. The studio is not taking client work,
      so this card exists to answer curiosity about what is above it.
    -->
    <section class="qh-container py-12 md:py-16">
      <div v-reveal class="qh-card qh-card-tint items-start gap-6 p-10 md:p-14">
        <h2 class="max-w-2xl text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.1] font-extrabold tracking-[-0.03em]">
          Ask us how any of it works.
        </h2>
        <p class="qh-card-sub max-w-lg text-lg leading-relaxed">
          We are not taking on client work, but we are always happy to talk about what we built,
          why we built it that way, and what we would do differently.
        </p>
        <a :href="`mailto:${studio.email}`" class="qh-btn qh-btn-primary">
          {{ studio.email }}
        </a>
      </div>
    </section>
  </div>
</template>
