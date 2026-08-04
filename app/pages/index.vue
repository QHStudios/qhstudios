<script setup lang="ts">
const { studio } = useAppConfig()

const [{ data: featured }, { data: papers }, { data: people }, { data: counts }] =
  await Promise.all([
    useAsyncData('home-projects', () =>
      queryCollection('projects')
        .where('draft', '=', false)
        .order('year', 'DESC')
        .order('weight', 'ASC')
        .limit(4)
        .all(),
    ),
    useAsyncData('home-papers', () =>
      queryCollection('papers')
        .where('draft', '=', false)
        .order('year', 'DESC')
        .limit(3)
        .all(),
    ),
    useAsyncData('home-people', () =>
      queryCollection('people').order('weight', 'ASC').all(),
    ),
    useAsyncData('home-counts', async () => ({
      projects: await queryCollection('projects').where('draft', '=', false).count(),
      papers: await queryCollection('papers').where('draft', '=', false).count(),
    })),
  ])

const founderNames = computed(() => (people.value ?? []).map((p) => p.name))

useSeoMeta({
  title: 'QH Studios',
  description: studio.description,
  ogTitle: `${studio.name} — ${studio.tagline}`,
  ogDescription: studio.description,
})

defineOgImageComponent('Studio', {
  eyebrow: `${studio.location} · Est. ${studio.founded}`,
  title: 'Software, research and systems design.',
  description: `${studio.name} is a two-person studio building considered software and publishing the research behind it.`,
})
</script>

<template>
  <div>
    <!-- Hero ------------------------------------------------------------- -->
    <section class="border-b border-line">
      <div class="qh-container pt-20 pb-16 md:pt-32 md:pb-24">
        <p v-reveal="0" class="qh-label text-accent">
          {{ studio.location }} · Est. {{ studio.founded }}
        </p>

        <h1
          v-reveal="1"
          class="mt-8 max-w-5xl text-[clamp(2.75rem,8vw,4.5rem)] leading-[0.98] font-semibold tracking-[-0.04em] text-balance"
        >
          Software, research<br class="hidden sm:block" />
          and systems design.
        </h1>

        <div class="mt-12 grid gap-10 md:grid-cols-12 md:gap-8">
          <p
            v-reveal="2"
            class="max-w-xl text-lg leading-relaxed text-muted text-pretty md:col-span-7"
          >
            {{ studio.name }} is a two-person studio building considered software and publishing
            the research behind it. We work across systems engineering, applied machine learning
            and interface design — from first principles through to production.
          </p>

          <dl class="grid grid-cols-2 gap-6 self-end md:col-span-4 md:col-start-9">
            <div v-reveal="3" class="border-t border-line pt-4">
              <dt class="qh-label">Projects</dt>
              <dd class="mt-2 font-mono text-3xl tracking-tight">
                <CountUp :value="counts?.projects ?? 0" />
              </dd>
            </div>
            <div v-reveal="4" class="border-t border-line pt-4">
              <dt class="qh-label">Papers</dt>
              <dd class="mt-2 font-mono text-3xl tracking-tight">
                <CountUp :value="counts?.papers ?? 0" />
              </dd>
            </div>
          </dl>
        </div>

        <div v-reveal="5" class="mt-14 flex flex-wrap gap-3">
          <NuxtLink to="/work" class="qh-btn qh-btn-accent">
            Selected work
            <span aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink to="/about" class="qh-btn">The studio</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Selected work ---------------------------------------------------- -->
    <section class="qh-container py-16 md:py-24">
      <div class="flex items-baseline justify-between gap-6 pb-2">
        <h2 class="qh-label">Selected work</h2>
        <NuxtLink to="/work" class="qh-link qh-label hover:text-text">All projects →</NuxtLink>
      </div>

      <div v-if="featured?.length">
        <ProjectRow
          v-for="(project, i) in featured"
          :key="project.id"
          v-reveal="i"
          :project="project"
          :index="i"
        />
        <div class="border-t border-line" />
      </div>

      <EmptyState
        v-else
        message="No projects yet."
        hint="Add a markdown file under content/projects/"
      />
    </section>

    <!-- Papers ----------------------------------------------------------- -->
    <section v-if="papers?.length" class="qh-container py-16 md:py-24">
      <div class="flex items-baseline justify-between gap-6 pb-2">
        <h2 class="qh-label">Recent publications</h2>
        <NuxtLink to="/papers" class="qh-link qh-label hover:text-text">All papers →</NuxtLink>
      </div>

      <PaperEntry
        v-for="(paper, i) in papers"
        :key="paper.id"
        v-reveal="i"
        :paper="paper"
        :index="i"
        :highlight-authors="founderNames"
      />
      <div class="border-t border-line" />
    </section>

    <!-- Founders --------------------------------------------------------- -->
    <section v-if="people?.length" class="qh-container py-16 md:py-24">
      <h2 class="qh-label pb-8">Founders</h2>
      <div class="grid gap-10 md:grid-cols-2 md:gap-12">
        <PersonCard
          v-for="(person, i) in people"
          :key="person.id"
          v-reveal="i"
          :person="person"
        />
      </div>
    </section>

    <!-- Contact ---------------------------------------------------------- -->
    <section class="qh-container py-16 md:py-24">
      <div v-reveal class="border-t border-line pt-12">
        <p class="qh-label">Get in touch</p>
        <p
          class="mt-6 max-w-3xl text-[clamp(1.75rem,4.5vw,2.75rem)] leading-[1.1] font-semibold tracking-[-0.03em] text-balance"
        >
          Have something worth building? We read every message.
        </p>
        <a
          :href="`mailto:${studio.email}`"
          class="qh-link mt-8 inline-block font-mono text-lg text-accent"
        >
          {{ studio.email }}
        </a>
      </div>
    </section>
  </div>
</template>
