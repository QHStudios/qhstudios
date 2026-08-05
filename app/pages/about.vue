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

defineOgImageComponent('Studio', {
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

    <section v-if="people?.length" class="qh-container pb-14">
      <div class="grid gap-5 md:grid-cols-2">
        <PersonCard
          v-for="(person, i) in people"
          :key="person.id"
          v-reveal="i"
          :person="person"
          :index="i"
        />
      </div>
    </section>

    <div class="qh-container pb-24">
      <div class="grid gap-12 md:grid-cols-12 md:gap-14">
        <div v-reveal class="md:col-span-7 lg:col-span-8">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />
          <EmptyState v-else message="No studio copy yet." hint="Add content/pages/about.md" />
        </div>

        <aside v-reveal="1" class="md:col-span-5 lg:col-span-4">
          <div class="qh-card qh-card-sage sticky top-24 gap-5">
            <dl class="grid gap-4">
              <div class="flex items-baseline justify-between gap-4">
                <dt class="qh-card-sub font-semibold">Founded</dt>
                <dd class="font-bold">{{ studio.founded }}</dd>
              </div>
              <div class="flex items-baseline justify-between gap-4">
                <dt class="qh-card-sub font-semibold">Based in</dt>
                <dd class="font-bold">{{ studio.location }}</dd>
              </div>
              <div class="flex items-baseline justify-between gap-4">
                <dt class="qh-card-sub font-semibold">Size</dt>
                <dd class="font-bold">{{ people?.length ?? 2 }} engineers</dd>
              </div>
            </dl>

            <a :href="`mailto:${studio.email}`" class="qh-btn qh-btn-primary mt-2">Get in touch</a>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
