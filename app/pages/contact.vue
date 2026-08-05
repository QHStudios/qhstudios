<script setup lang="ts">
const { studio, socials } = useAppConfig()

const { data: page } = await useAsyncData('contact-page', () =>
  queryCollection('pages').path('/contact').first(),
)

const channels = computed(() =>
  [
    { label: 'Email', value: studio.email, href: `mailto:${studio.email}` },
    socials.github && {
      label: 'GitHub',
      value: socials.github.replace(/^https?:\/\//, ''),
      href: socials.github,
    },
    socials.linkedin && {
      label: 'LinkedIn',
      value: socials.linkedin.replace(/^https?:\/\//, ''),
      href: socials.linkedin,
    },
  ].filter(Boolean) as { label: string; value: string; href: string }[],
)

useSeoMeta({
  title: () => page.value?.title ?? 'Contact',
  description: () => page.value?.description ?? `Get in touch with ${studio.name}.`,
})

defineOgImageComponent('Studio', {
  eyebrow: 'Contact',
  title: page.value?.title ?? 'Ask us about the work.',
  description: studio.email,
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Contact"
      :title="page?.title ?? 'Ask us about the work.'"
      :lead="page?.subtitle ?? 'Not taking client projects, but always happy to talk about what is here.'"
    />

    <div class="qh-container pb-24">
      <div class="grid gap-12 md:grid-cols-12 md:gap-14">
        <div v-reveal class="md:col-span-7 lg:col-span-8">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />
        </div>

        <aside v-reveal="1" class="md:col-span-5 lg:col-span-4">
          <div class="sticky top-24 flex flex-col gap-5">
            <div class="qh-card qh-card-tint gap-3">
              <p class="qh-card-sub font-semibold">Email</p>
              <a :href="`mailto:${studio.email}`" class="qh-link text-xl font-extrabold break-all">
                {{ studio.email }}
              </a>
            </div>

            <div class="qh-card gap-4 shadow-soft">
              <dl class="grid gap-4">
                <div v-for="channel in channels.slice(1)" :key="channel.label">
                  <dt class="qh-label">{{ channel.label }}</dt>
                  <dd class="mt-1">
                    <a
                      :href="channel.href"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="qh-link font-semibold break-all"
                    >
                      {{ channel.value }}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt class="qh-label">Location</dt>
                  <dd class="mt-1 font-semibold">{{ studio.location }}</dd>
                </div>
              </dl>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
