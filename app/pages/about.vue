<script setup lang="ts">
const { studio } = useAppConfig()

const [{ data: page }, { data: people }] = await Promise.all([
  useAsyncData('about-page', () => queryCollection('pages').path('/about').first()),
  useAsyncData('about-people', () => queryCollection('people').order('weight', 'ASC').all()),
])

useSeoMeta({
  title: () => page.value?.title ?? 'Studio',
  description: () => page.value?.description ?? studio.description,
})

defineOgImageComponent('Studio', {
  eyebrow: 'Studio',
  title: page.value?.title ?? 'A two-person studio.',
  description: page.value?.subtitle ?? studio.description,
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Studio"
      :title="page?.title ?? 'A two-person studio.'"
      :lead="page?.subtitle ?? studio.description"
      :meta="`Est. ${studio.founded}`"
    />

    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-16">
        <div class="md:col-span-7 lg:col-span-8">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />
          <EmptyState
            v-else
            message="No studio copy yet."
            hint="Add content/pages/about.md"
          />
        </div>

        <aside class="md:col-span-4 md:col-start-9">
          <dl class="sticky top-24 space-y-5">
            <div class="flex items-baseline justify-between gap-4 border-t border-line pt-3">
              <dt class="qh-label">Founded</dt>
              <dd class="font-mono text-sm">{{ studio.founded }}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-4 border-t border-line pt-3">
              <dt class="qh-label">Based in</dt>
              <dd class="font-mono text-sm">{{ studio.location }}</dd>
            </div>
            <div class="flex items-baseline justify-between gap-4 border-t border-line pt-3">
              <dt class="qh-label">Size</dt>
              <dd class="font-mono text-sm">{{ people?.length ?? 2 }} founders</dd>
            </div>
            <div class="border-t border-line pt-3">
              <dt class="qh-label">Contact</dt>
              <dd class="mt-2">
                <a :href="`mailto:${studio.email}`" class="qh-link font-mono text-sm">
                  {{ studio.email }}
                </a>
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>

    <!-- Founders -->
    <section v-if="people?.length" class="qh-container pb-24">
      <h2 class="qh-label pb-8">Founders</h2>
      <div class="grid gap-10 md:grid-cols-2 md:gap-12">
        <PersonCard
          v-for="(person, i) in people"
          :key="person.id"
          v-reveal="i"
          :person="person"
        />
      </div>
    </section>
  </div>
</template>
