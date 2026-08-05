<script setup lang="ts">
import type { Accent } from '~/composables/useAccent'

/**
 * One page per founder: bio on top, CV below, both from the same markdown file.
 * Lives at the site root (/magnus). Explicit routes like /about and /work are
 * static and therefore win over this dynamic segment.
 */
const route = useRoute()
const { longDate } = useFormat()
const { resolve, cardClass } = useAccent()

const { data: person } = await useAsyncData(`person-${route.path}`, () =>
  queryCollection('people').path(route.path).first(),
)

if (!person.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const slug = computed(() => person.value!.slug)
const cv = computed(() => person.value?.cv)
const tint = computed(() => cardClass(resolve(person.value?.accent as Accent | undefined, 0)))

const { data: related } = await useAsyncData(`person-related-${route.path}`, async () => {
  const [projects, papers] = await Promise.all([
    queryCollection('projects').where('draft', '=', false).order('year', 'DESC').all(),
    queryCollection('papers').where('draft', '=', false).order('year', 'DESC').all(),
  ])

  const surname = person.value!.name.split(' ').at(-1)!

  return {
    projects: projects.filter((p) => (p.contributors ?? []).includes(slug.value)),
    papers: papers.filter((p) => p.authors.some((author) => author.includes(surname))),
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

function print() {
  if (import.meta.client) window.print()
}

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
    <div class="qh-container pt-6 pb-10 print:hidden" data-print="hide">
      <NuxtLink to="/about" class="qh-btn qh-btn-quiet -ml-3">
        <span aria-hidden="true">&larr;</span> About the studio
      </NuxtLink>
    </div>

    <!-- Bio -->
    <header class="qh-container">
      <div v-reveal class="qh-card gap-6 p-8 md:p-12" :class="tint">
        <p class="qh-pill">{{ person.role }}</p>

        <h1 class="text-[clamp(2.25rem,6vw,3.5rem)] leading-[1.03] font-extrabold tracking-[-0.03em]">
          {{ person.name }}
        </h1>

        <p class="qh-card-sub max-w-2xl text-lg leading-relaxed text-pretty">
          {{ person.summary }}
        </p>

        <div class="flex flex-wrap items-center gap-x-5 gap-y-2 print:hidden" data-print="hide">
          <span v-if="person.location" class="qh-card-sub font-semibold">
            {{ person.location }}
          </span>
          <span v-if="person.pronouns" class="qh-card-sub font-semibold">
            {{ person.pronouns }}
          </span>
          <a
            v-for="link in links"
            :key="link.href"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
            class="qh-link font-semibold"
          >
            {{ link.label }}
          </a>
        </div>
      </div>
    </header>

    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-14">
        <div class="md:col-span-7 lg:col-span-8">
          <div v-reveal>
            <ContentRenderer :value="person" class="qh-prose" />
          </div>

          <!-- CV -->
          <section v-if="cv" class="mt-16">
            <div
              class="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5 print:border-0 print:pb-2"
            >
              <div>
                <h2 class="text-3xl font-extrabold tracking-[-0.025em] print:text-[16pt]">
                  Curriculum vitae
                </h2>
                <p v-if="cv.headline" class="mt-2 text-muted print:text-[10pt]">
                  {{ cv.headline }}
                </p>
              </div>

              <button type="button" class="qh-btn print:hidden" data-print="hide" @click="print">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 9V3h10v6M7 19H4v-7h16v7h-3M7 15h10v6H7z" />
                </svg>
                Download PDF
              </button>
            </div>

            <div
              v-if="cv.email || cv.phone || cv.website"
              class="qh-print-url mt-5 flex flex-wrap gap-x-5 gap-y-2 text-muted print:mt-2 print:text-[9pt]"
            >
              <a v-if="cv.email" :href="`mailto:${cv.email}`" class="qh-link font-semibold">
                {{ cv.email }}
              </a>
              <a
                v-if="cv.phone"
                :href="`tel:${cv.phone.replace(/\s+/g, '')}`"
                class="qh-link font-semibold"
              >
                {{ cv.phone }}
              </a>
              <a
                v-if="cv.website"
                :href="cv.website"
                target="_blank"
                rel="noopener noreferrer"
                class="qh-link font-semibold"
              >
                {{ cv.website.replace(/^https?:\/\//, '') }}
              </a>
            </div>

            <p
              v-if="cv.summary"
              class="mt-6 max-w-[66ch] text-[1.0625rem] leading-[1.75] text-muted text-pretty print:mt-3 print:text-[10pt]"
            >
              {{ cv.summary }}
            </p>

            <div class="mt-10 space-y-10 print:mt-5 print:space-y-5">
              <CvSection
                v-for="(section, i) in cv.sections ?? []"
                :key="`${section.title}-${i}`"
                v-reveal="i"
                :title="section.title"
                :kind="section.kind ?? 'timeline'"
                :entries="section.entries"
              />

              <section v-if="cv.skills?.length" class="qh-print-keep">
                <h2 class="text-xl font-extrabold tracking-[-0.02em] print:text-[12pt]">Skills</h2>
                <dl class="mt-6 space-y-4 print:mt-3 print:space-y-2">
                  <div
                    v-for="group in cv.skills ?? []"
                    :key="group.group"
                    class="qh-print-keep grid gap-x-8 gap-y-2 md:grid-cols-[9rem_1fr] print:grid-cols-[7rem_1fr]"
                  >
                    <dt class="font-semibold text-faint print:text-[9pt]">{{ group.group }}</dt>
                    <dd class="flex flex-wrap gap-2 print:gap-1">
                      <span
                        v-for="item in group.items"
                        :key="item"
                        class="qh-pill print:px-1 print:py-0 print:text-[8pt]"
                      >
                        {{ item }}
                      </span>
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            <p class="mt-10 qh-label print:mt-4 print:text-[8pt]">
              Updated {{ longDate(cv.updated) }}
            </p>
          </section>
        </div>

        <!-- Sidebar -->
        <aside class="md:col-span-5 lg:col-span-4 print:hidden" data-print="hide">
          <div class="sticky top-24 flex flex-col gap-5">
            <div v-if="person.focus?.length" class="qh-card gap-3 shadow-soft">
              <p class="qh-label">Focus</p>
              <div class="flex flex-wrap gap-2">
                <span v-for="item in person.focus ?? []" :key="item" class="qh-pill">
                  {{ item }}
                </span>
              </div>
            </div>

            <div v-if="related?.projects.length" class="qh-card gap-4 shadow-soft">
              <p class="qh-label">Projects</p>
              <ul class="flex flex-col gap-3">
                <li v-for="p in related.projects" :key="p.id">
                  <NuxtLink :to="p.path" class="group block">
                    <span class="qh-link font-semibold">{{ p.title }}</span>
                    <span class="mt-0.5 block text-sm text-faint">{{ p.year }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div v-if="related?.papers.length" class="qh-card gap-4 shadow-soft">
              <p class="qh-label">Publications</p>
              <ul class="flex flex-col gap-3">
                <li v-for="p in related.papers" :key="p.id">
                  <NuxtLink :to="p.path" class="group block">
                    <span class="qh-link font-semibold">{{ p.title }}</span>
                    <span class="mt-0.5 block text-sm text-faint">{{ p.year }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
