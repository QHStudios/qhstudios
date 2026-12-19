<script setup lang="ts">
const route = useRoute()
const { longDate } = useFormat()
const { statusLabel, isMoving, trackClass, orderForDisplay, hasPage } = useProject()

const { data: project } = await useAsyncData(`project-${route.path}`, () =>
  queryCollection('projects').path(route.path).first(),
)

if (!project.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

/** Contributors, any paper that names this project, and the project after it. */
const { data: related } = await useAsyncData(`project-related-${route.path}`, async () => {
  const slug = route.path.split('/').pop() ?? ''
  const [everyone, papers, projects] = await Promise.all([
    queryCollection('people').order('weight', 'ASC').all(),
    queryCollection('papers').where('draft', '=', false).all(),
    queryCollection('projects')
      .where('draft', '=', false)
      .order('year', 'DESC')
      .order('weight', 'ASC')
      .all(),
  ])

  // "Next" walks the same order the work index shows, and wraps, so the last
  // write-up leads back to the first instead of to a dead end.
  const readable = orderForDisplay(projects).filter((p) => hasPage(p))
  const at = readable.findIndex((p) => p.path === route.path)
  const next = readable.length > 1 && at !== -1 ? readable[(at + 1) % readable.length] : null

  return {
    contributors: everyone.filter((person) =>
      (project.value?.contributors ?? []).includes(person.slug),
    ),
    papers: papers.filter((paper) => paper.project === slug),
    next: next
      ? { path: next.path, title: next.title, kind: next.kind, cover: next.cover, track: next.track }
      : null,
  }
})

const status = computed(() => project.value?.status ?? 'archived')

const facts = computed(() =>
  [
    { label: 'Year', value: String(project.value?.year ?? '') },
    { label: 'Status', value: statusLabel[status.value] },
    project.value?.role && { label: 'Role', value: project.value.role },
    project.value?.client && { label: 'Client', value: project.value.client },
    project.value?.date && { label: 'Updated', value: longDate(project.value.date) },
  ].filter(Boolean) as { label: string; value: string }[],
)

const toc = computed(() => project.value?.body?.toc?.links ?? [])

useSeoMeta({
  title: () => project.value?.title,
  description: () => project.value?.summary,
  ogTitle: () => project.value?.title,
  ogDescription: () => project.value?.summary,
  ogType: 'article',
})

defineOgImage('Studio', {
  eyebrow: `${project.value?.kind ?? 'Work'}, ${project.value?.year}`,
  title: project.value?.title,
  description: project.value?.summary,
})
</script>

<template>
  <article v-if="project" :class="trackClass(project)">
    <div class="qh-progress print:hidden" aria-hidden="true" />

    <header class="qh-shell qh-enter pt-10 md:pt-14">
      <div>
        <NuxtLink to="/work" class="qh-back">
          <span aria-hidden="true" class="qh-arrow-back">&larr;</span>
          All work
        </NuxtLink>
      </div>

      <div class="mt-9 flex flex-wrap items-center gap-2">
        <span v-if="project.kind" class="qh-badge">{{ project.kind }}</span>
        <span class="qh-badge qh-badge-neutral" :class="isMoving(status) && 'qh-badge-live'">
          {{ statusLabel[status] }}
        </span>
        <span class="qh-data ml-1">{{ project.year }}</span>
      </div>

      <h1 class="qh-h1 mt-6 max-w-5xl">{{ project.title }}</h1>

      <p class="qh-lede mt-7 max-w-3xl">{{ project.summary }}</p>

      <div v-if="project.links?.length" class="mt-9 flex flex-wrap gap-3">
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
          <span aria-hidden="true">&nearr;</span>
        </a>
      </div>
    </header>

    <!-- The cover, as a picture: full colour, full width, in a frame. -->
    <div v-if="project.cover" class="qh-shell mt-12 md:mt-16">
      <div class="qh-media aspect-[16/9] rounded-lg md:aspect-[21/9] md:rounded-xl">
        <img :src="project.cover" :alt="project.coverAlt ?? ''" decoding="async">
      </div>
    </div>

    <!-- At a glance -->
    <section v-if="project.highlights?.length" class="qh-shell mt-12 md:mt-16" aria-label="At a glance">
      <StatGrid :items="project.highlights" />
    </section>

    <div class="qh-shell py-14 md:py-24">
      <div class="grid gap-x-16 gap-y-14 lg:grid-cols-12">
        <div class="min-w-0 lg:col-span-8">
          <ContentRenderer :value="project" class="qh-prose" />
        </div>

        <!--
          The sidebar is a spec sheet that scrolls away, followed by the table
          of contents, which does not: it is the last child of a column as
          tall as the article, so `sticky` keeps it in view for the whole read.
        -->
        <aside class="flex flex-col gap-6 lg:col-span-4">
            <div class="qh-card p-6">
              <p class="qh-side-title">Details</p>
              <dl class="qh-facts mt-3">
                <div v-for="fact in facts" :key="fact.label">
                  <dt>{{ fact.label }}</dt>
                  <dd>{{ fact.value }}</dd>
                </div>
              </dl>
            </div>

            <div v-if="related?.contributors.length || project.collaborators?.length" class="qh-card p-6">
              <p class="qh-side-title">Built by</p>
              <ul class="mt-4 space-y-3.5">
                <li v-for="person in related?.contributors ?? []" :key="person.id">
                  <NuxtLink :to="`/${person.slug}`" class="qh-link font-medium">
                    {{ person.name }}
                  </NuxtLink>
                </li>
                <li v-for="person in project.collaborators ?? []" :key="person.name">
                  <span class="text-ink">{{ person.name }}</span>
                  <span v-if="person.role" class="qh-meta block">{{ person.role }}</span>
                </li>
              </ul>
            </div>

            <div v-if="project.stack?.length" class="qh-card p-6">
              <p class="qh-side-title">Stack</p>
              <div class="mt-4 flex flex-wrap gap-1.5">
                <span v-for="tech in project.stack ?? []" :key="tech" class="qh-chip">{{ tech }}</span>
              </div>
            </div>

            <!-- Papers that came out of this project -->
            <div v-if="related?.papers.length" class="qh-card qh-track-software p-6">
              <p class="qh-side-title">
                {{ related.papers.length === 1 ? 'Publication' : 'Publications' }}
              </p>
              <ul class="mt-4 space-y-5">
                <li v-for="paper in related.papers" :key="paper.id">
                  <NuxtLink :to="paper.path" class="group block">
                    <span class="font-medium text-ink transition-colors group-hover:text-tone">
                      {{ paper.title }}
                    </span>
                    <span class="qh-meta mt-1.5 block">
                      {{ paper.venueShort ?? paper.venue }}
                      <span aria-hidden="true" class="qh-arrow ml-1">&rarr;</span>
                    </span>
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <!-- Grows to fill the rest of the column, which is what gives the
                 sticky list inside it room to travel. -->
            <div v-if="toc.length" class="hidden flex-1 lg:block">
              <PageToc :links="toc" class="sticky top-28 pt-2" />
            </div>
        </aside>
      </div>
    </div>

    <!-- Where to go next, so a write-up never ends on a dead end. -->
    <nav v-if="related?.next" class="qh-shell pb-4" aria-label="Next project">
      <NuxtLink
        :to="related.next.path"
        class="qh-card qh-card-link group flex flex-col overflow-hidden sm:flex-row sm:items-stretch"
        :class="trackClass(related.next)"
      >
        <div class="flex flex-1 flex-col justify-center p-7 md:p-10">
          <p class="qh-kicker">Next</p>
          <p class="qh-h2 mt-4 transition-colors group-hover:text-tone">{{ related.next.title }}</p>
          <p class="mt-5 inline-flex items-center gap-2 font-semibold">
            {{ related.next.kind ?? 'Project' }}
            <span aria-hidden="true" class="qh-arrow">&rarr;</span>
          </p>
        </div>
        <div
          v-if="related.next.cover"
          class="qh-media aspect-[16/9] shrink-0 sm:aspect-auto sm:min-h-[15rem] sm:w-[40%]"
          aria-hidden="true"
        >
          <img :src="related.next.cover" alt="" loading="lazy" decoding="async" class="sm:absolute sm:inset-0">
        </div>
      </NuxtLink>
    </nav>
  </article>
</template>
