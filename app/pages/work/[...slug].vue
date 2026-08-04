<script setup lang="ts">
const route = useRoute()
const { longDate } = useFormat()

const { data: project } = await useAsyncData(`project-${route.path}`, () =>
  queryCollection('projects').path(route.path).first(),
)

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

const { data: surround } = await useAsyncData(`project-surround-${route.path}`, () =>
  queryCollectionItemSurroundings('projects', route.path, {
    fields: ['title', 'summary', 'year'],
  }),
)

/** Resolve contributor slugs to full people records for the credits block. */
const { data: contributors } = await useAsyncData(
  `project-people-${route.path}`,
  async () => {
    const slugs = project.value?.contributors ?? []
    if (!slugs.length) return []
    const everyone = await queryCollection('people').all()
    return everyone.filter((person) => slugs.includes(person.slug))
  },
)

const statusLabel: Record<string, string> = {
  'live': 'Live',
  'in-progress': 'In progress',
  'archived': 'Archived',
  'concept': 'Concept',
}

const facts = computed(() =>
  [
    { label: 'Year', value: String(project.value?.year ?? '') },
    { label: 'Status', value: statusLabel[project.value?.status ?? 'live'] },
    project.value?.role && { label: 'Role', value: project.value.role },
    project.value?.client && { label: 'Client', value: project.value.client },
  ].filter(Boolean) as { label: string; value: string }[],
)

const previous = computed(() => surround.value?.[0])
const next = computed(() => surround.value?.[1])

useSeoMeta({
  title: () => project.value?.title,
  description: () => project.value?.summary,
  ogTitle: () => project.value?.title,
  ogDescription: () => project.value?.summary,
  ogType: 'article',
})

defineOgImageComponent('Studio', {
  eyebrow: `Work · ${project.value?.year}`,
  title: project.value?.title,
  description: project.value?.summary,
})
</script>

<template>
  <article v-if="project">
    <!-- Masthead --------------------------------------------------------- -->
    <header class="border-b border-line">
      <div class="qh-container pt-12 pb-14 md:pt-16 md:pb-20">
        <NuxtLink
          to="/work"
          class="qh-link qh-label inline-flex items-center gap-2 hover:text-text"
        >
          <span aria-hidden="true">←</span> Work
        </NuxtLink>

        <h1
          class="mt-10 max-w-4xl text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em] text-balance"
        >
          {{ project.title }}
        </h1>

        <p class="mt-6 max-w-2xl text-lg leading-relaxed text-muted text-pretty">
          {{ project.summary }}
        </p>

        <div v-if="project.links?.length" class="mt-10 flex flex-wrap gap-3">
          <a
            v-for="link in project.links ?? []"
            :key="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="qh-btn"
            :class="link === project.links[0] && 'qh-btn-accent'"
          >
            {{ link.label }}
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </header>

    <!-- Cover ------------------------------------------------------------ -->
    <div v-if="project.cover" class="qh-container pt-12">
      <NuxtImg
        :src="project.cover"
        :alt="project.coverAlt ?? project.title"
        class="w-full border border-line"
        format="webp"
        sizes="100vw md:1200px"
        loading="eager"
      />
    </div>

    <!-- Body + sidebar --------------------------------------------------- -->
    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-16">
        <div v-reveal class="md:col-span-7 lg:col-span-8">
          <ContentRenderer :value="project" class="qh-prose" />
        </div>

        <aside v-reveal="1" class="md:col-span-4 md:col-start-9">
          <div class="sticky top-24 space-y-9">
            <dl class="space-y-5">
              <div
                v-for="fact in facts"
                :key="fact.label"
                class="flex items-baseline justify-between gap-4 border-t border-line pt-3"
              >
                <dt class="qh-label">{{ fact.label }}</dt>
                <dd class="text-right font-mono text-sm text-text">{{ fact.value }}</dd>
              </div>
            </dl>

            <div v-if="project.stack?.length" class="border-t border-line pt-4">
              <p class="qh-label">Stack</p>
              <div class="mt-3 flex flex-wrap gap-1.5">
                <span v-for="tech in project.stack ?? []" :key="tech" class="qh-tag">{{ tech }}</span>
              </div>
            </div>

            <div v-if="contributors?.length" class="border-t border-line pt-4">
              <p class="qh-label">Built by</p>
              <ul class="mt-3 space-y-2">
                <li v-for="person in contributors" :key="person.id">
                  <NuxtLink :to="`/people/${person.slug}`" class="qh-link text-sm text-text">
                    {{ person.name }}
                  </NuxtLink>
                  <span class="ml-2 text-xs text-faint">{{ person.role }}</span>
                </li>
              </ul>
            </div>

            <div v-if="project.tags?.length" class="border-t border-line pt-4">
              <p class="qh-label">Tags</p>
              <div class="mt-3 flex flex-wrap gap-1.5">
                <span v-for="tag in project.tags ?? []" :key="tag" class="qh-tag">{{ tag }}</span>
              </div>
            </div>

            <p v-if="project.date" class="qh-label border-t border-line pt-4">
              Updated {{ longDate(project.date) }}
            </p>
          </div>
        </aside>
      </div>
    </div>

    <!-- Prev / next ------------------------------------------------------ -->
    <nav v-if="previous || next" class="border-t border-line" aria-label="More projects">
      <div class="qh-container grid gap-px sm:grid-cols-2">
        <NuxtLink
          v-if="previous"
          :to="previous.path!"
          class="group py-10 pr-6 sm:border-r sm:border-line"
        >
          <p class="qh-label">← Previous</p>
          <p class="mt-3 text-lg font-medium tracking-tight transition-colors group-hover:text-accent">
            {{ previous.title }}
          </p>
        </NuxtLink>
        <span v-else class="hidden sm:block" />

        <NuxtLink v-if="next" :to="next.path!" class="group py-10 sm:pl-6 sm:text-right">
          <p class="qh-label">Next →</p>
          <p class="mt-3 text-lg font-medium tracking-tight transition-colors group-hover:text-accent">
            {{ next.title }}
          </p>
        </NuxtLink>
      </div>
    </nav>
  </article>
</template>
