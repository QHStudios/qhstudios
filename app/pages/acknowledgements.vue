<script setup lang="ts">
const [{ data: page }, { data: entries }] = await Promise.all([
  useAsyncData('ack-page', () => queryCollection('pages').path('/acknowledgements').first()),
  useAsyncData('ack-entries', () =>
    queryCollection('acknowledgements').order('weight', 'ASC').all(),
  ),
])

/** Group by category, preserving first-seen category order. */
const grouped = computed(() => {
  const groups = new Map<string, NonNullable<typeof entries.value>>()
  for (const entry of entries.value ?? []) {
    const category = entry.category ?? 'Other'
    const bucket = groups.get(category) ?? []
    bucket.push(entry)
    groups.set(category, bucket)
  }
  return [...groups.entries()]
})

useSeoMeta({
  title: () => page.value?.title ?? 'Acknowledgements',
  description: () =>
    page.value?.description ??
    'The people, institutions and open-source projects that made our work possible.',
})

defineOgImageComponent('Studio', {
  eyebrow: 'Acknowledgements',
  title: page.value?.title ?? 'Nothing here was built alone.',
  description: 'The people and projects our work rests on.',
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Acknowledgements"
      :title="page?.title ?? 'Nothing here was built alone.'"
      :lead="
        page?.subtitle ??
        'Collaborators, supervisors, institutions and open-source maintainers whose work sits underneath ours.'
      "
      :meta="`${entries?.length ?? 0} credits`"
    />

    <div class="qh-container py-14 md:py-20">
      <ContentRenderer v-if="page" :value="page" class="qh-prose mb-16" />

      <section v-for="[category, group] in grouped" :key="category" class="mb-14 last:mb-0">
        <div class="flex items-baseline gap-6 pb-2">
          <h2 class="qh-label">{{ category }}</h2>
          <span class="h-px flex-1 bg-line" aria-hidden="true" />
          <span class="qh-label">{{ group.length }}</span>
        </div>

        <ul>
          <li
            v-for="(entry, i) in group"
            :key="entry.id"
            v-reveal="i"
            class="grid gap-x-8 gap-y-1 border-t border-line py-5 md:grid-cols-12"
          >
            <div class="md:col-span-4">
              <p class="font-medium tracking-[-0.01em]">
                <a
                  v-if="entry.href"
                  :href="entry.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="qh-link"
                >
                  {{ entry.name }}
                  <span class="text-faint" aria-hidden="true">↗</span>
                </a>
                <template v-else>{{ entry.name }}</template>
              </p>
              <p v-if="entry.role" class="mt-1 qh-label">{{ entry.role }}</p>
            </div>

            <div class="md:col-span-8">
              <ContentRenderer :value="entry" class="qh-prose max-w-none text-sm" />
            </div>
          </li>
        </ul>
        <div class="border-t border-line" />
      </section>

      <EmptyState
        v-if="!grouped.length"
        message="No acknowledgements yet."
        hint="Add a markdown file under content/acknowledgements/"
      />
    </div>
  </div>
</template>
