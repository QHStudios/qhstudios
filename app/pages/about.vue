<script setup lang="ts">
const { studio } = useAppConfig()

const [{ data: page }, { data: people }] = await Promise.all([
  useAsyncData('about-page', () => queryCollection('pages').path('/about').first()),
  useAsyncData('about-people', () => queryCollection('people').order('weight', 'ASC').all()),
])

useSeoMeta({
  title: () => page.value?.title ?? 'About',
  description: () => page.value?.description ?? studio.description,
})

defineOgImage('Studio', {
  eyebrow: 'About',
  title: page.value?.title ?? 'Two engineers, one studio.',
  description: page.value?.subtitle ?? studio.description,
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="About"
      :title="page?.title ?? 'Two engineers, one studio.'"
      :lead="page?.subtitle ?? studio.description"
    />

    <section v-if="people?.length" class="qh-shell">
      <SectionHead title="The two of us" />

      <PersonCard
        v-for="(person, i) in people"
        :key="person.id"
        :person="person"
        :index="i + 1"
      />
    </section>

    <div class="qh-shell pt-20 pb-8 md:pt-28">
      <div class="grid gap-14 md:grid-cols-12 md:gap-16">
        <div class="md:col-span-7 lg:col-span-8">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />
          <EmptyState v-else message="No studio copy yet." hint="Add content/pages/about.md" />
        </div>

        <aside class="md:col-span-5 lg:col-span-4">
          <div class="sticky top-24">
            <p class="qh-mono border-b border-line-strong pb-3">Studio</p>

            <dl>
              <div class="flex items-baseline justify-between gap-6 border-b border-line py-3">
                <dt class="qh-mono">Founded</dt>
                <dd class="font-mono text-sm tabular-nums">{{ studio.founded }}</dd>
              </div>
              <div class="flex items-baseline justify-between gap-6 border-b border-line py-3">
                <dt class="qh-mono">Based in</dt>
                <dd class="font-mono text-sm">{{ studio.location }}</dd>
              </div>
              <div class="flex items-baseline justify-between gap-6 border-b border-line py-3">
                <dt class="qh-mono">Size</dt>
                <dd class="font-mono text-sm tabular-nums">
                  {{ people?.length ?? 2 }} engineers
                </dd>
              </div>
            </dl>

            <a
              :href="`mailto:${studio.email}`"
              class="qh-link mt-6 inline-block font-mono text-sm break-all hover:text-accent"
            >
              {{ studio.email }}
            </a>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
