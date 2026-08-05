<script setup lang="ts">
import type { Accent } from '~/composables/useAccent'

const route = useRoute()
const { longDate } = useFormat()
const { resolve, cardClass } = useAccent()

const { data: project } = await useAsyncData(`project-${route.path}`, () =>
  queryCollection('projects').path(route.path).first(),
)

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

/** Contributors, plus any paper that names this project. */
const { data: related } = await useAsyncData(`project-related-${route.path}`, async () => {
  const slug = route.path.split('/').pop() ?? ''
  const [everyone, papers] = await Promise.all([
    queryCollection('people').all(),
    queryCollection('papers').where('draft', '=', false).all(),
  ])

  return {
    contributors: everyone.filter((person) =>
      (project.value?.contributors ?? []).includes(person.slug),
    ),
    papers: papers.filter((paper) => paper.project === slug),
  }
})

const tint = computed(() => cardClass(resolve(project.value?.accent as Accent | undefined, 0)))

const statusLabel: Record<string, string> = {
  'live': 'Live',
  'in-progress': 'In progress',
  'archived': 'Completed',
  'concept': 'Concept',
}

const facts = computed(() =>
  [
    { label: 'Year', value: String(project.value?.year ?? '') },
    { label: 'Status', value: statusLabel[project.value?.status ?? 'archived'] },
    project.value?.role && { label: 'Role', value: project.value.role },
    project.value?.client && { label: 'Client', value: project.value.client },
  ].filter(Boolean) as { label: string; value: string }[],
)

useSeoMeta({
  title: () => project.value?.title,
  description: () => project.value?.summary,
  ogTitle: () => project.value?.title,
  ogDescription: () => project.value?.summary,
  ogType: 'article',
})

defineOgImageComponent('Studio', {
  eyebrow: `${project.value?.kind ?? 'Work'}, ${project.value?.year}`,
  title: project.value?.title,
  description: project.value?.summary,
})
</script>

<template>
  <article v-if="project">
    <div class="qh-container pt-6 pb-10">
      <NuxtLink to="/work" class="qh-btn qh-btn-quiet -ml-3">
        <span aria-hidden="true">&larr;</span> All work
      </NuxtLink>
    </div>

    <!-- Masthead -->
    <header class="qh-container">
      <div v-reveal class="qh-card gap-6 p-8 md:p-12" :class="tint">
        <div class="flex flex-wrap items-center gap-2">
          <span v-if="project.kind" class="qh-pill">{{ project.kind }}</span>
          <span class="qh-pill">{{ project.year }}</span>
        </div>

        <h1
          class="max-w-4xl text-[clamp(2rem,5.5vw,3.25rem)] leading-[1.05] font-extrabold tracking-[-0.03em]"
        >
          {{ project.title }}
        </h1>

        <p class="qh-card-sub max-w-2xl text-lg leading-relaxed text-pretty">
          {{ project.summary }}
        </p>

        <div v-if="project.links?.length" class="mt-2 flex flex-wrap gap-3">
          <a
            v-for="(link, i) in project.links ?? []"
            :key="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="qh-btn"
            :class="i === 0 && 'qh-btn-primary'"
          >
            {{ link.label }}
            <span aria-hidden="true">&#8599;</span>
          </a>
        </div>
      </div>
    </header>

    <div v-if="project.cover" class="qh-container pt-10">
      <NuxtImg
        :src="project.cover"
        :alt="project.coverAlt ?? project.title"
        class="w-full rounded-2xl shadow-card"
        format="webp"
        sizes="100vw md:1100px"
        loading="eager"
      />
    </div>

    <!-- Body and sidebar -->
    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-14">
        <div v-reveal class="md:col-span-7 lg:col-span-8">
          <ContentRenderer :value="project" class="qh-prose" />
        </div>

        <aside v-reveal="1" class="md:col-span-5 lg:col-span-4">
          <div class="sticky top-24 flex flex-col gap-5">
            <div class="qh-card gap-4 shadow-soft">
              <dl class="grid gap-4">
                <div
                  v-for="fact in facts"
                  :key="fact.label"
                  class="flex items-baseline justify-between gap-4"
                >
                  <dt class="qh-label">{{ fact.label }}</dt>
                  <dd class="font-semibold">{{ fact.value }}</dd>
                </div>
              </dl>

              <div v-if="project.stack?.length" class="border-t border-line pt-4">
                <p class="qh-label">Stack</p>
                <div class="mt-3 flex flex-wrap gap-2">
                  <span v-for="tech in project.stack ?? []" :key="tech" class="qh-pill">
                    {{ tech }}
                  </span>
                </div>
              </div>

              <div
                v-if="related?.contributors.length || project.collaborators?.length"
                class="border-t border-line pt-4"
              >
                <p class="qh-label">Built by</p>
                <ul class="mt-3 space-y-2">
                  <li v-for="person in related?.contributors ?? []" :key="person.id">
                    <NuxtLink :to="`/${person.slug}`" class="qh-link font-semibold">
                      {{ person.name }}
                    </NuxtLink>
                  </li>
                  <li v-for="person in project.collaborators ?? []" :key="person.name">
                    <span class="font-semibold">{{ person.name }}</span>
                    <span v-if="person.role" class="block text-sm text-faint">
                      {{ person.role }}
                    </span>
                  </li>
                </ul>
              </div>

              <p v-if="project.date" class="border-t border-line pt-4 qh-label">
                Updated {{ longDate(project.date) }}
              </p>
            </div>

            <!-- Papers that came out of this project -->
            <div v-if="related?.papers.length" class="qh-card qh-card-violet gap-4">
              <p class="font-bold">
                {{ related.papers.length === 1 ? 'Publication' : 'Publications' }}
              </p>
              <ul class="flex flex-col gap-4">
                <li v-for="paper in related.papers" :key="paper.id">
                  <NuxtLink :to="paper.path" class="group block">
                    <span class="qh-link font-semibold">{{ paper.title }}</span>
                    <span class="qh-card-sub mt-1 block text-sm">
                      {{ paper.venue }}, {{ paper.year }}
                    </span>
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </article>
</template>
