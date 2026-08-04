<script setup lang="ts">
const { longDate } = useFormat()

const [{ data: people }, { data: cvs }] = await Promise.all([
  useAsyncData('cv-people', () => queryCollection('people').order('weight', 'ASC').all()),
  useAsyncData('cv-list', () =>
    queryCollection('cvs').where('listed', '=', true).order('weight', 'ASC').all(),
  ),
])

/** Group CV variants under the person they belong to. */
const grouped = computed(() =>
  (people.value ?? []).map((person) => ({
    person,
    variants: (cvs.value ?? []).filter((cv) => cv.person === person.slug),
  })),
)

/** CVs whose `person` does not match any people file — surfaced, not hidden. */
const orphans = computed(() => {
  const slugs = new Set((people.value ?? []).map((p) => p.slug))
  return (cvs.value ?? []).filter((cv) => !slugs.has(cv.person))
})

useSeoMeta({
  title: 'CV',
  description: 'Live, always-current CVs for the founders of QH Studios.',
})

defineOgImageComponent('Studio', {
  eyebrow: 'CV',
  title: 'Live CVs, kept current.',
  description: 'Generated from a single source of truth, and printable to A4.',
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="CV"
      title="Live CVs, kept current."
      lead="Each CV is generated from a single source of truth, so what you read here is never out of date. Every variant prints cleanly to A4."
      :meta="`${cvs?.length ?? 0} versions`"
    />

    <div class="qh-container pb-24">
      <section
        v-for="({ person, variants }, i) in grouped"
        :key="person.id"
        class="border-b border-line py-12 last:border-b-0"
        :class="i === 0 && 'pt-10'"
      >
        <div class="grid gap-8 md:grid-cols-12 md:gap-12">
          <div class="md:col-span-4">
            <h2 class="text-2xl font-semibold tracking-[-0.025em]">{{ person.name }}</h2>
            <p class="mt-2 qh-label">{{ person.role }}</p>
            <NuxtLink
              :to="`/people/${person.slug}`"
              class="qh-link mt-5 inline-block text-sm text-muted hover:text-text"
            >
              Profile →
            </NuxtLink>
          </div>

          <div class="md:col-span-8">
            <div v-if="variants.length" class="grid gap-px sm:grid-cols-2">
              <NuxtLink
                v-for="(cv, vi) in variants"
                :key="cv.id"
                v-reveal="{ index: vi, variant: 'scale' }"
                :to="cv.path"
                class="group border border-line p-6 transition-[border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:border-accent"
              >
                <div class="flex items-start justify-between gap-4">
                  <p class="qh-label text-accent">{{ cv.label }}</p>
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="square"
                    class="mt-0.5 shrink-0 text-faint transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent"
                    aria-hidden="true"
                  >
                    <path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" />
                  </svg>
                </div>

                <p class="mt-4 text-lg leading-snug font-medium tracking-[-0.015em]">
                  {{ cv.title }}
                </p>
                <p v-if="cv.summary" class="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted">
                  {{ cv.summary }}
                </p>
                <p class="mt-5 qh-label">Updated {{ longDate(cv.updated) }}</p>
              </NuxtLink>
            </div>

            <p v-else class="text-sm text-muted">
              No CV published yet.
              <span class="qh-label ml-2">content/cv/{{ person.slug }}/</span>
            </p>
          </div>
        </div>
      </section>

      <section v-if="orphans.length" class="border-t border-line py-12">
        <p class="qh-label">Unlinked CVs</p>
        <ul class="mt-4 space-y-2">
          <li v-for="cv in orphans" :key="cv.id">
            <NuxtLink :to="cv.path" class="qh-link text-sm">
              {{ cv.title }} — {{ cv.label }}
            </NuxtLink>
            <span class="ml-2 text-xs text-faint">
              no people file matches “{{ cv.person }}”
            </span>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
