<script setup lang="ts">
definePageMeta({ layout: 'document' })

const route = useRoute()
const { longDate } = useFormat()

const { data: cv } = await useAsyncData(`cv-${route.path}`, () =>
  queryCollection('cvs').path(route.path).first(),
)

/**
 * /cv/magnus has no document of its own — send it to that person's first
 * listed variant so the short URL is always shareable.
 */
if (!cv.value) {
  const personSlug = route.path.replace(/^\/cv\//, '').replace(/\/$/, '')
  const fallback = await queryCollection('cvs')
    .where('person', '=', personSlug)
    .where('listed', '=', true)
    .order('weight', 'ASC')
    .first()

  if (fallback?.path) {
    await navigateTo(fallback.path, { redirectCode: 302, replace: true })
  } else {
    throw createError({ statusCode: 404, statusMessage: 'CV not found', fatal: true })
  }
}

/** Sibling variants for the switcher. */
const { data: variants } = await useAsyncData(`cv-variants-${route.path}`, () =>
  cv.value
    ? queryCollection('cvs')
        .where('person', '=', cv.value.person)
        .where('listed', '=', true)
        .order('weight', 'ASC')
        .all()
    : Promise.resolve([]),
)

const { data: person } = await useAsyncData(`cv-person-${route.path}`, () =>
  cv.value
    ? queryCollection('people').where('slug', '=', cv.value.person).first()
    : Promise.resolve(null),
)

/** Contact row: only the fields actually filled in. */
const contacts = computed(() => {
  const c = cv.value
  if (!c) return []
  return [
    c.email && { label: c.email, href: `mailto:${c.email}` },
    c.phone && { label: c.phone, href: `tel:${c.phone.replace(/\s+/g, '')}` },
    c.website && { label: c.website.replace(/^https?:\/\//, ''), href: c.website },
    ...Object.entries(c.socials ?? {})
      .filter(([, href]) => Boolean(href))
      .map(([key, href]) => ({
        label: key.charAt(0).toUpperCase() + key.slice(1),
        href: href as string,
      })),
  ].filter(Boolean) as { label: string; href: string }[]
})

function print() {
  if (import.meta.client) window.print()
}

useSeoMeta({
  title: () => (cv.value ? `${cv.value.title} — CV (${cv.value.label})` : 'CV'),
  description: () => cv.value?.summary,
})

defineOgImageComponent('Studio', {
  eyebrow: `Curriculum vitae · ${cv.value?.label}`,
  title: cv.value?.title,
  description: cv.value?.headline,
})
</script>

<template>
  <div v-if="cv" class="qh-container py-12 md:py-16 print:py-0">
    <!-- Toolbar (screen only) -------------------------------------------- -->
    <div
      class="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-6 print:hidden"
      data-print="hide"
    >
      <NuxtLink to="/cv" class="qh-link qh-label inline-flex items-center gap-2 hover:text-text">
        <span aria-hidden="true">←</span> All CVs
      </NuxtLink>

      <div class="flex flex-wrap items-center gap-3">
        <div v-if="variants && variants.length > 1" class="flex gap-px">
          <NuxtLink
            v-for="variant in variants"
            :key="variant.id"
            :to="variant.path"
            class="qh-tag transition-colors"
            :class="
              variant.path === cv.path
                ? 'border-accent bg-accent-tint text-text'
                : 'hover:border-line-strong hover:text-text'
            "
          >
            {{ variant.label }}
          </NuxtLink>
        </div>

        <button type="button" class="qh-btn" @click="print">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linecap="square"
            aria-hidden="true"
          >
            <path d="M7 9V3h10v6M7 19H4v-7h16v7h-3M7 15h10v6H7z" />
          </svg>
          Download PDF
        </button>
      </div>
    </div>

    <!-- Document ---------------------------------------------------------- -->
    <article class="mx-auto max-w-3xl pt-12 print:max-w-none print:pt-0">
      <header class="qh-print-keep">
        <div class="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h1
            class="text-[clamp(2rem,5vw,3rem)] leading-none font-semibold tracking-[-0.035em] print:text-[22pt]"
          >
            {{ cv.title }}
          </h1>
          <p class="qh-label print:text-[8pt]">{{ cv.label }}</p>
        </div>

        <p v-if="cv.headline" class="mt-3 text-lg text-muted print:mt-1 print:text-[11pt]">
          {{ cv.headline }}
        </p>

        <div
          v-if="contacts.length || cv.location"
          class="qh-print-url mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 print:mt-2"
        >
          <span v-if="cv.location" class="font-mono text-xs text-faint print:text-[8.5pt]">
            {{ cv.location }}
          </span>
          <a
            v-for="contact in contacts"
            :key="contact.href"
            :href="contact.href"
            target="_blank"
            rel="noopener noreferrer"
            class="qh-link font-mono text-xs text-muted hover:text-text print:text-[8.5pt]"
          >
            {{ contact.label }}
          </a>
        </div>

        <p
          v-if="cv.summary"
          class="mt-8 max-w-[68ch] leading-relaxed text-muted text-pretty print:mt-3 print:text-[10pt]"
        >
          {{ cv.summary }}
        </p>
      </header>

      <div class="mt-12 space-y-12 print:mt-5 print:space-y-5">
        <CvSection
          v-for="(section, i) in cv.sections ?? []"
          :key="`${section.title}-${i}`"
          v-reveal="i"
          :title="section.title"
          :kind="section.kind ?? 'timeline'"
          :entries="section.entries"
        />

        <section v-if="cv.skills?.length" class="border-t border-line pt-6 print:pt-4">
          <h2 class="qh-label">Skills</h2>
          <dl class="mt-6 space-y-4 print:mt-3 print:space-y-2">
            <div
              v-for="group in cv.skills ?? []"
              :key="group.group"
              class="qh-print-keep grid gap-x-8 gap-y-1 md:grid-cols-[9rem_1fr] print:grid-cols-[7rem_1fr]"
            >
              <dt class="font-mono text-xs text-faint print:text-[8.5pt]">{{ group.group }}</dt>
              <dd class="flex flex-wrap gap-1.5 print:gap-1">
                <span
                  v-for="item in group.items"
                  :key="item"
                  class="qh-tag print:border-neutral-400 print:px-1 print:py-0 print:text-[8pt]"
                >
                  {{ item }}
                </span>
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <!-- Optional free-form notes from the markdown body -->
      <ContentRenderer :value="cv" class="qh-prose mt-12 print:mt-5 print:text-[10pt]" />

      <footer
        class="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5 print:mt-6"
      >
        <p class="qh-label print:text-[8pt]">Updated {{ longDate(cv.updated) }}</p>
        <p class="qh-label print:text-[8pt]">qhstudios.dk/cv/{{ cv.person }}/{{ cv.variant }}</p>
      </footer>

      <div v-if="person" class="mt-10 print:hidden" data-print="hide">
        <NuxtLink :to="`/people/${person.slug}`" class="qh-link text-sm text-muted hover:text-text">
          More about {{ person.name }} →
        </NuxtLink>
      </div>
    </article>
  </div>
</template>
