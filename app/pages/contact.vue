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
  title: page.value?.title ?? 'Tell us what you are building.',
  description: studio.email,
})
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Contact"
      :title="page?.title ?? 'Tell us what you are building.'"
      :lead="
        page?.subtitle ??
        'We take on a small number of engagements a year, and we answer every message that is not a mailing list.'
      "
    />

    <div class="qh-container py-14 md:py-20">
      <div class="grid gap-12 md:grid-cols-12 md:gap-16">
        <div class="md:col-span-7 lg:col-span-6">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />

          <a
            :href="`mailto:${studio.email}`"
            class="qh-link mt-10 inline-block text-[clamp(1.5rem,3.5vw,2.25rem)] font-semibold tracking-[-0.03em] text-accent"
          >
            {{ studio.email }}
          </a>
        </div>

        <div class="md:col-span-4 md:col-start-9">
          <dl class="space-y-5">
            <div
              v-for="channel in channels"
              :key="channel.label"
              class="border-t border-line pt-3"
            >
              <dt class="qh-label">{{ channel.label }}</dt>
              <dd class="mt-2">
                <a
                  :href="channel.href"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="qh-link font-mono text-sm break-all"
                >
                  {{ channel.value }}
                </a>
              </dd>
            </div>

            <div class="border-t border-line pt-3">
              <dt class="qh-label">Location</dt>
              <dd class="mt-2 font-mono text-sm">{{ studio.location }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  </div>
</template>
