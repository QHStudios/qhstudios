<script setup lang="ts">
/**
 * One page per founder: bio on top, CV below, both from the same markdown file.
 * Lives at the site root (/magnus). Explicit routes like /about and /work are
 * static and therefore win over this dynamic segment.
 */
const route = useRoute()
const { longDate } = useFormat()
const { trackClass } = useProject()

const { data: person } = await useAsyncData(`person-${route.path}`, () =>
  queryCollection('people').path(route.path).first(),
)

if (!person.value) {
  throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
}

const slug = computed(() => person.value!.slug)
const cv = computed(() => person.value?.cv)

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

const labels: Record<string, string> = { github: 'GitHub', linkedin: 'LinkedIn', orcid: 'ORCID' }

const links = computed(() =>
  Object.entries(person.value?.socials ?? {})
    .filter(([, href]) => Boolean(href))
    .map(([key, href]) => ({
      key,
      label: labels[key] ?? key.charAt(0).toUpperCase() + key.slice(1),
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

defineOgImage('Studio', {
  eyebrow: person.value?.role,
  title: person.value?.name,
  description: person.value?.summary,
})
</script>

<template>
  <div v-if="person">
    <!-- Bio -->
    <header class="qh-shell pt-10 md:pt-14 print:pt-0">
      <div class="print:hidden" data-print="hide">
        <NuxtLink to="/about" class="qh-back">
          <span aria-hidden="true" class="qh-arrow-back">&larr;</span>
          About the studio
        </NuxtLink>
      </div>

      <div class="mt-9 grid items-end gap-x-14 gap-y-10 lg:grid-cols-12 print:mt-0 print:block">
        <div class="qh-enter" :class="person.avatar ? 'lg:col-span-7' : 'lg:col-span-9'">
          <p class="qh-kicker print:text-[9pt]">{{ person.role }}</p>

          <h1 class="qh-h1 mt-5 print:text-[20pt] print:tracking-normal">{{ person.name }}</h1>

          <p class="qh-lede mt-7 print:max-w-none print:text-[10pt]">{{ person.summary }}</p>

          <div class="mt-8 flex flex-wrap items-center gap-2 print:hidden" data-print="hide">
            <span v-if="person.location" class="qh-chip">{{ person.location }}</span>
            <span v-if="person.pronouns" class="qh-chip">{{ person.pronouns }}</span>
            <a
              v-for="link in links"
              :key="link.href"
              :href="link.href"
              :target="link.key === 'email' ? undefined : '_blank'"
              :rel="link.key === 'email' ? undefined : 'noopener noreferrer'"
              class="qh-btn min-h-0 px-4 py-1.5 text-sm"
            >
              {{ link.label }}
              <span v-if="link.key !== 'email'" aria-hidden="true">&nearr;</span>
            </a>
          </div>
        </div>

        <!-- The portrait. Here it is a picture of a person and is described as
             one; on the cards it is decoration beside the name. -->
        <div v-if="person.avatar" class="lg:col-span-5 print:hidden" data-print="hide">
          <div class="qh-media ml-auto aspect-[5/4] max-w-xl rounded-lg lg:aspect-[4/3]">
            <img
              :src="person.avatar"
              :alt="`Portrait of ${person.name}`"
              decoding="async"
              class="object-[50%_24%]"
            >
          </div>
        </div>
      </div>
    </header>

    <div class="qh-shell py-14 md:py-24 print:py-0">
      <!--
        `print:block` matters more than it looks: the sidebar is hidden when
        printing, but a 12-column grid still reserves its tracks, so the CV
        would set itself in 8 columns of an A4 page. Collapsing to block flow
        gives it the full measure.
      -->
      <div class="grid gap-x-16 gap-y-14 lg:grid-cols-12 print:block">
        <div class="min-w-0 lg:col-span-8">
          <ContentRenderer :value="person" class="qh-prose" />

          <!-- CV -->
          <section v-if="cv" class="mt-20 print:mt-8">
            <div
              class="flex flex-wrap items-end justify-between gap-4 border-b border-line-strong pb-6 print:border-0 print:pb-2"
            >
              <div>
                <h2 class="qh-h2 print:text-[16pt]">Curriculum vitae</h2>
                <p v-if="cv.headline" class="mt-3 text-body print:text-[10pt]">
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
                  <path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" />
                </svg>
                Download PDF
              </button>
            </div>

            <div
              v-if="cv.email || cv.phone || cv.website"
              class="qh-print-url qh-data mt-5 flex flex-wrap gap-x-6 gap-y-2 print:mt-2 print:text-[9pt]"
            >
              <a v-if="cv.email" :href="`mailto:${cv.email}`" class="transition-colors hover:text-ink">
                {{ cv.email }}
              </a>
              <a
                v-if="cv.phone"
                :href="`tel:${cv.phone.replace(/\s+/g, '')}`"
                class="transition-colors hover:text-ink"
              >
                {{ cv.phone }}
              </a>
              <a
                v-if="cv.website"
                :href="cv.website"
                target="_blank"
                rel="noopener noreferrer"
                class="transition-colors hover:text-ink"
              >
                {{ cv.website.replace(/^https?:\/\//, '') }}
              </a>
            </div>

            <p
              v-if="cv.summary"
              class="mt-7 max-w-[68ch] text-lg leading-[1.7] text-body text-pretty print:mt-3 print:text-[10pt]"
            >
              {{ cv.summary }}
            </p>

            <div class="mt-14 space-y-14 print:mt-5 print:space-y-5">
              <CvSection
                v-for="(section, i) in cv.sections ?? []"
                :key="`${section.title}-${i}`"
                :title="section.title"
                :kind="section.kind ?? 'timeline'"
                :entries="section.entries"
              />

              <section v-if="cv.skills?.length" class="qh-print-keep">
                <h3 class="qh-side-title border-b border-line-strong pb-3 print:text-[11pt]">
                  Skills
                </h3>
                <dl>
                  <div
                    v-for="group in cv.skills ?? []"
                    :key="group.group"
                    class="qh-print-keep grid gap-x-8 gap-y-2.5 border-b border-line py-4 md:grid-cols-[9.5rem_1fr] print:py-1"
                  >
                    <dt class="qh-meta font-medium md:pt-0.5 print:text-[9pt]">{{ group.group }}</dt>
                    <dd class="flex flex-wrap gap-1.5 print:gap-x-3 print:text-[9pt]">
                      <span v-for="item in group.items" :key="item" class="qh-chip">{{ item }}</span>
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            <p class="qh-data mt-10 print:mt-4 print:text-[8pt]">
              Updated {{ longDate(cv.updated) }}
            </p>
          </section>
        </div>

        <!-- Sidebar -->
        <aside class="lg:col-span-4 print:hidden" data-print="hide">
          <div class="flex flex-col gap-6 lg:sticky lg:top-28">
            <div v-if="person.focus?.length" class="qh-card p-6">
              <p class="qh-side-title">Focus</p>
              <div class="mt-4 flex flex-wrap gap-1.5">
                <span v-for="item in person.focus ?? []" :key="item" class="qh-chip whitespace-normal">
                  {{ item }}
                </span>
              </div>
            </div>

            <div v-if="related?.projects.length" class="qh-card p-6">
              <p class="qh-side-title">Projects</p>
              <ul class="mt-2">
                <li
                  v-for="p in related.projects"
                  :key="p.id"
                  class="border-b border-line last:border-0"
                  :class="trackClass(p)"
                >
                  <NuxtLink :to="p.path" class="group flex items-baseline justify-between gap-4 py-3">
                    <span class="font-medium text-ink transition-colors group-hover:text-tone">
                      {{ p.title }}
                    </span>
                    <span class="qh-data shrink-0">{{ p.year }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div v-if="related?.papers.length" class="qh-card p-6">
              <p class="qh-side-title">Publications</p>
              <ul class="mt-2">
                <li v-for="p in related.papers" :key="p.id" class="border-b border-line last:border-0">
                  <NuxtLink :to="p.path" class="group flex items-baseline justify-between gap-4 py-3">
                    <span class="font-medium text-ink transition-colors group-hover:text-tone">
                      {{ p.title }}
                    </span>
                    <span class="qh-data shrink-0">{{ p.year }}</span>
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
