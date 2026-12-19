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

    <section v-if="people?.length" class="qh-shell qh-section-tight">
      <div class="grid gap-6 lg:grid-cols-2">
        <PersonCard v-for="person in people" :key="person.id" :person="person" />
      </div>
    </section>

    <div class="qh-shell qh-section-tight">
      <div class="grid gap-x-16 gap-y-14 lg:grid-cols-12">
        <div class="min-w-0 lg:col-span-8">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />
          <EmptyState v-else message="No studio copy yet." hint="Add content/pages/about.md" />
        </div>

        <aside class="lg:col-span-4">
          <div class="qh-card p-6 lg:sticky lg:top-28">
            <p class="qh-side-title">Studio</p>

            <dl class="qh-facts mt-3">
              <div>
                <dt>Founded</dt>
                <dd>{{ studio.founded }}</dd>
              </div>
              <div>
                <dt>Based in</dt>
                <dd>{{ studio.location }}</dd>
              </div>
              <div>
                <dt>Size</dt>
                <dd>{{ people?.length ?? 2 }} engineers</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a :href="`mailto:${studio.email}`" class="qh-link break-all">{{ studio.email }}</a>
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>

    <section class="qh-shell qh-section">
      <SectionIntro kicker="The story so far" title="How we got here." />
      <div class="mt-12">
        <StoryTimeline />
      </div>
    </section>

    <ContactPanel />
  </div>
</template>
