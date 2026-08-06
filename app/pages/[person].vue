<script setup lang="ts">
/**
 * One page per founder: bio on top, CV below, both from the same markdown file.
 * Lives at the site root (/magnus). Explicit routes like /about and /work are
 * static and therefore win over this dynamic segment.
 */
const route = useRoute()
const { longDate } = useFormat()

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

defineOgImage('Studio', {
  eyebrow: person.value?.role,
  title: person.value?.name,
  description: person.value?.summary,
})
</script>

<template>
  <div v-if="person">
    <div class="qh-shell pt-8 print:hidden" data-print="hide">
      <NuxtLink to="/about" class="qh-mono qh-link hover:text-ink">About the studio</NuxtLink>
    </div>

    <!-- Bio -->
    <header class="qh-shell qh-enter pt-10 pb-14 md:pt-14 md:pb-16">
      <p class="qh-mono print:text-[9pt]">{{ person.role }}</p>

      <h1
        class="qh-display mt-6 text-[clamp(2.25rem,5.6vw,3.75rem)] print:text-[20pt] print:tracking-normal"
      >
        {{ person.name }}
      </h1>

      <p class="qh-lede mt-7 text-muted print:max-w-none print:text-[10pt]">
        {{ person.summary }}
      </p>

      <div class="qh-tags qh-mono mt-8 print:hidden" data-print="hide">
        <span v-if="person.location">{{ person.location }}</span>
        <span v-if="person.pronouns">{{ person.pronouns }}</span>
        <a
          v-for="link in links"
          :key="link.href"
          :href="link.href"
          target="_blank"
          rel="noopener noreferrer"
          class="qh-link hover:text-ink"
        >
          {{ link.label }}
        </a>
      </div>
    </header>

    <hr class="qh-rule qh-rule-strong print:hidden" data-print="hide" />

    <div class="qh-shell py-14 md:py-20 print:py-0">
      <!--
        `print:block` matters more than it looks: the sidebar is hidden when
        printing, but a 12-column grid still reserves its tracks, so the CV was
        setting itself in 7 columns of an A4 page and leaving the right third
        empty. Collapsing to block flow gives it the full measure.
      -->
      <div class="grid gap-14 md:grid-cols-12 md:gap-16 print:block">
        <div class="md:col-span-7 lg:col-span-8">
          <ContentRenderer :value="person" class="qh-prose" />

          <!-- CV -->
          <section v-if="cv" class="mt-20 print:mt-8">
            <div
              class="flex flex-wrap items-end justify-between gap-4 border-b border-line-strong pb-5 print:border-0 print:pb-2"
            >
              <div>
                <h2 class="text-2xl font-medium tracking-[-0.03em] print:text-[16pt]">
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
              class="qh-print-url qh-tags qh-mono mt-5 print:mt-2 print:text-[9pt]"
            >
              <a v-if="cv.email" :href="`mailto:${cv.email}`" class="qh-link hover:text-ink">
                {{ cv.email }}
              </a>
              <a
                v-if="cv.phone"
                :href="`tel:${cv.phone.replace(/\s+/g, '')}`"
                class="qh-link hover:text-ink"
              >
                {{ cv.phone }}
              </a>
              <a
                v-if="cv.website"
                :href="cv.website"
                target="_blank"
                rel="noopener noreferrer"
                class="qh-link hover:text-ink"
              >
                {{ cv.website.replace(/^https?:\/\//, '') }}
              </a>
            </div>

            <p
              v-if="cv.summary"
              class="mt-7 max-w-[68ch] text-[1.0625rem] leading-[1.7] text-muted text-pretty print:mt-3 print:text-[10pt]"
            >
              {{ cv.summary }}
            </p>

            <div class="mt-12 space-y-12 print:mt-5 print:space-y-5">
              <CvSection
                v-for="(section, i) in cv.sections ?? []"
                :key="`${section.title}-${i}`"
                :title="section.title"
                :kind="section.kind ?? 'timeline'"
                :entries="section.entries"
              />

              <section v-if="cv.skills?.length" class="qh-print-keep">
                <h2 class="qh-mono border-b border-line-strong pb-3 print:text-[12pt]">Skills</h2>
                <dl class="mt-5 print:mt-3">
                  <div
                    v-for="group in cv.skills ?? []"
                    :key="group.group"
                    class="qh-print-keep qh-grid border-b border-line py-3 print:py-1"
                  >
                    <dt class="qh-mono print:text-[9pt]">{{ group.group }}</dt>
                    <dd class="qh-tags qh-mono text-muted print:text-[8pt]">
                      <span v-for="item in group.items" :key="item">{{ item }}</span>
                    </dd>
                  </div>
                </dl>
              </section>
            </div>

            <p class="qh-mono mt-10 print:mt-4 print:text-[8pt]">
              Updated {{ longDate(cv.updated) }}
            </p>
          </section>
        </div>

        <!-- Sidebar -->
        <aside class="md:col-span-5 lg:col-span-4 print:hidden" data-print="hide">
          <div class="sticky top-24 flex flex-col gap-10">
            <div v-if="person.focus?.length">
              <p class="qh-mono border-b border-line-strong pb-3">Focus</p>
              <div class="qh-tags qh-mono mt-4 text-muted">
                <span v-for="item in person.focus ?? []" :key="item">{{ item }}</span>
              </div>
            </div>

            <div v-if="related?.projects.length">
              <p class="qh-mono border-b border-line-strong pb-3">Projects</p>
              <ul>
                <li v-for="p in related.projects" :key="p.id" class="border-b border-line py-3">
                  <NuxtLink :to="p.path" class="flex items-baseline justify-between gap-4">
                    <span class="qh-link hover:text-accent">{{ p.title }}</span>
                    <span class="qh-mono shrink-0">{{ p.year }}</span>
                  </NuxtLink>
                </li>
              </ul>
            </div>

            <div v-if="related?.papers.length">
              <p class="qh-mono border-b border-line-strong pb-3">Publications</p>
              <ul>
                <li v-for="p in related.papers" :key="p.id" class="border-b border-line py-3">
                  <NuxtLink :to="p.path" class="flex items-baseline justify-between gap-4">
                    <span class="qh-link hover:text-accent">{{ p.title }}</span>
                    <span class="qh-mono shrink-0">{{ p.year }}</span>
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
