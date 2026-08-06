<script setup lang="ts">
const route = useRoute()
const { longDate } = useFormat()
const { statusLabel, isActive } = useProject()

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

const status = computed(() => project.value?.status ?? 'archived')

const facts = computed(() =>
  [
    { label: 'Year', value: String(project.value?.year ?? '') },
    { label: 'Status', value: statusLabel[status.value] },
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

defineOgImage('Studio', {
  eyebrow: `${project.value?.kind ?? 'Work'}, ${project.value?.year}`,
  title: project.value?.title,
  description: project.value?.summary,
})
</script>

<template>
  <article v-if="project">
    <div class="qh-shell pt-8">
      <NuxtLink to="/work" class="qh-mono qh-link hover:text-ink">Work index</NuxtLink>
    </div>

    <!--
      Masthead. Was a tinted rounded card; the page now opens on the same ground
      as everything else, with the metadata line and the rule doing the framing
      a coloured box used to do.

      The cover image bleeds off the right edge and fades out before it reaches
      the headline, the same way it does in the log row the reader arrived from.
      Below `lg` there is no column to spare and it falls back to the block
      under this header instead.
    -->
    <header
      class="qh-hero qh-shell qh-enter pt-10 pb-14 md:pt-14 md:pb-20"
      :class="project.cover && 'qh-hero-has-media'"
    >
      <!-- Plain <img> for the same reason as in ProjectCard: this site is
           prerendered with no server, and /_ipx/… sources need one. -->
      <img
        v-if="project.cover"
        :src="project.cover"
        :alt="project.coverAlt ?? ''"
        class="qh-hero-media"
        decoding="async"
      >

      <div class="qh-tags qh-mono">
        <span v-if="project.kind">{{ project.kind }}</span>
        <span>{{ project.year }}</span>
      </div>

      <h1 class="qh-display mt-6 max-w-4xl text-[clamp(2.125rem,5vw,3.5rem)]">
        {{ project.title }}
      </h1>

      <p class="qh-lede mt-7 text-muted">
        {{ project.summary }}
      </p>

      <div v-if="project.links?.length" class="mt-10 flex flex-wrap gap-3">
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
        </a>
      </div>
    </header>

    <!-- The narrow-screen home for the cover, where the masthead has no room
         to hold it. Hidden once the hero takes it over at `lg`. -->
    <div v-if="project.cover" class="qh-shell pb-4 lg:hidden">
      <!-- Held at the same saturation as the masthead's copy of it, so the
           image does not change character with the viewport. -->
      <img
        :src="project.cover"
        :alt="project.coverAlt ?? ''"
        class="w-full brightness-[1.12] saturate-[.46]"
        decoding="async"
      >
    </div>

    <hr class="qh-rule qh-rule-strong" />

    <!-- Body and sidebar -->
    <div class="qh-shell py-14 md:py-20">
      <div class="grid gap-14 md:grid-cols-12 md:gap-16">
        <div class="md:col-span-7 lg:col-span-8">
          <ContentRenderer :value="project" class="qh-prose" />
        </div>

        <!--
          The sidebar is a spec sheet, not a stack of cards. Every value hangs
          off the same ruled two-column grid the log rows use.
        -->
        <aside class="md:col-span-5 lg:col-span-4">
          <div class="sticky top-24 flex flex-col gap-10">
            <div>
              <p class="qh-mono border-b border-line-strong pb-3">Details</p>

              <dl>
                <div
                  v-for="fact in facts"
                  :key="fact.label"
                  class="flex items-baseline justify-between gap-6 border-b border-line py-3"
                >
                  <dt class="qh-mono">{{ fact.label }}</dt>
                  <dd
                    class="text-right text-sm"
                    :class="
                      fact.label === 'Status' && isActive(status) ? 'text-accent' : 'text-ink'
                    "
                  >
                    {{ fact.value }}
                  </dd>
                </div>

                <div v-if="project.date" class="flex items-baseline justify-between gap-6 py-3">
                  <dt class="qh-mono">Updated</dt>
                  <dd class="text-right text-sm">{{ longDate(project.date) }}</dd>
                </div>
              </dl>
            </div>

            <div v-if="project.stack?.length">
              <p class="qh-mono border-b border-line-strong pb-3">Stack</p>
              <div class="qh-tags qh-mono mt-4 text-muted">
                <span v-for="tech in project.stack ?? []" :key="tech">{{ tech }}</span>
              </div>
            </div>

            <div v-if="related?.contributors.length || project.collaborators?.length">
              <p class="qh-mono border-b border-line-strong pb-3">Built by</p>
              <ul class="mt-4 space-y-3">
                <li v-for="person in related?.contributors ?? []" :key="person.id">
                  <NuxtLink :to="`/${person.slug}`" class="qh-link hover:text-accent">
                    {{ person.name }}
                  </NuxtLink>
                </li>
                <li v-for="person in project.collaborators ?? []" :key="person.name">
                  <span>{{ person.name }}</span>
                  <span v-if="person.role" class="qh-mono-plain block">{{ person.role }}</span>
                </li>
              </ul>
            </div>

            <!-- Papers that came out of this project -->
            <div v-if="related?.papers.length">
              <p class="qh-mono border-b border-line-strong pb-3">
                {{ related.papers.length === 1 ? 'Publication' : 'Publications' }}
              </p>
              <ul class="mt-4 space-y-4">
                <li v-for="paper in related.papers" :key="paper.id">
                  <NuxtLink :to="paper.path" class="block">
                    <span class="qh-link hover:text-accent">{{ paper.title }}</span>
                    <span class="qh-mono-plain mt-1 block">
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
