<script setup lang="ts">
const route = useRoute()
const { longDate } = useFormat()

const { data: person } = await useAsyncData(`person-${route.path}`, () =>
  queryCollection('people').path(route.path).first(),
)

if (!person.value) {
  throw createError({ statusCode: 404, statusMessage: 'Person not found', fatal: true })
}

const slug = computed(() => person.value!.slug)

const { data: related } = await useAsyncData(`person-related-${route.path}`, async () => {
  const [projects, papers, cvs] = await Promise.all([
    queryCollection('projects').where('draft', '=', false).order('year', 'DESC').all(),
    queryCollection('papers').where('draft', '=', false).order('year', 'DESC').all(),
    queryCollection('cvs')
      .where('person', '=', slug.value)
      .where('listed', '=', true)
      .order('weight', 'ASC')
      .all(),
  ])

  return {
    projects: projects.filter((p) => (p.contributors ?? []).includes(slug.value)),
    // Match on surname so "M. Quist" and "Magnus Quist" both resolve.
    papers: papers.filter((p) =>
      p.authors.some((author) => author.includes(person.value!.name.split(' ').at(-1)!)),
    ),
    cvs,
  }
})

const links = computed(() =>
  Object.entries(person.value?.socials ?? {})
    .filter(([, href]) => Boolean(href))
    .map(([key, href]) => ({
      label: key.charAt(0).toUpperCase() + key.slice(1),
      href: key === 'email' ? `mailto:${href}` : (href as string),
    })),
)

useSeoMeta({
  title: () => person.value?.name,
  description: () => person.value?.summary,
  ogType: 'profile',
})

defineOgImageComponent('Studio', {
  eyebrow: person.value?.role,
  title: person.value?.name,
  description: person.value?.summary,
})
</script>

<template>
  <div v-if="person">
    <header class="border-b border-line">
      <div class="qh-container pt-12 pb-14 md:pt-16 md:pb-20">
        <NuxtLink to="/about" class="qh-link qh-label inline-flex items-center gap-2 hover:text-text">
          <span aria-hidden="true">←</span> Studio
        </NuxtLink>

        <div class="mt-10 grid gap-10 md:grid-cols-12 md:gap-12">
          <div class="md:col-span-8">
            <h1
              class="text-[clamp(2.25rem,6vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em]"
            >
              {{ person.name }}
            </h1>
            <p class="mt-4 text-lg text-muted">{{ person.role }}</p>
            <p class="mt-6 max-w-2xl leading-relaxed text-muted text-pretty">
              {{ person.summary }}
            </p>
          </div>

          <div class="md:col-span-3 md:col-start-10">
            <NuxtImg
              v-if="person.avatar"
              :src="person.avatar"
              :alt="person.name"
              class="w-full border border-line grayscale"
              format="webp"
              sizes="240px md:280px"
            />
          </div>
        </div>

        <div class="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3">
          <span v-if="person.location" class="qh-label">{{ person.location }}</span>
          <span v-if="person.pronouns" class="qh-label">{{ person.pronouns }}</span>
          <a
            v-for="link in links"
            :key="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="qh-link font-mono text-xs tracking-[0.06em] text-muted uppercase hover:text-text"
          >
            {{ link.label }} ↗
          </a>
        </div>
      </div>
    </header>

    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-16">
        <div class="md:col-span-7 lg:col-span-8">
          <ContentRenderer :value="person" class="qh-prose" />

          <!-- Projects -->
          <section v-if="related?.projects.length" class="mt-16">
            <h2 class="qh-label pb-2">Projects</h2>
            <ProjectRow
              v-for="(project, i) in related.projects"
              :key="project.id"
              :project="project"
              :index="i"
            />
            <div class="border-t border-line" />
          </section>

          <!-- Papers -->
          <section v-if="related?.papers.length" class="mt-16">
            <h2 class="qh-label pb-2">Publications</h2>
            <PaperEntry
              v-for="(paper, i) in related.papers"
              :key="paper.id"
              :paper="paper"
              :index="i"
              :highlight-authors="[person.name]"
            />
            <div class="border-t border-line" />
          </section>
        </div>

        <aside class="md:col-span-4 md:col-start-9">
          <div class="sticky top-24 space-y-9">
            <div v-if="related?.cvs.length" class="border-t border-line pt-4">
              <p class="qh-label">Curriculum vitae</p>
              <ul class="mt-3 space-y-3">
                <li v-for="cv in related.cvs" :key="cv.id">
                  <NuxtLink :to="cv.path" class="group block">
                    <span class="qh-link text-sm text-text">{{ cv.label }} →</span>
                    <span class="mt-1 block qh-label">
                      Updated {{ longDate(cv.updated) }}
                    </span>
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div v-if="person.focus?.length" class="border-t border-line pt-4">
              <p class="qh-label">Focus</p>
              <div class="mt-3 flex flex-wrap gap-1.5">
                <span v-for="item in person.focus ?? []" :key="item" class="qh-tag">{{ item }}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
