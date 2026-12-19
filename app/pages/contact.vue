<script setup lang="ts">
const { studio, socials } = useAppConfig()

const { data: page } = await useAsyncData('contact-page', () =>
  queryCollection('pages').path('/contact').first(),
)

const channels = computed(() =>
  [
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

defineOgImage('Studio', {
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

    <!-- The address is the page: the one thing anyone arriving here wants. -->
    <section class="qh-shell qh-section-tight">
      <div class="qh-panel px-7 py-10 md:px-12 md:py-14">
        <p class="qh-kicker">Email</p>
        <div class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-4">
          <a
            :href="`mailto:${studio.email}`"
            class="qh-link font-display text-[clamp(1.625rem,5vw,3.25rem)] leading-tight font-bold tracking-[-0.035em] break-all"
          >
            {{ studio.email }}
          </a>
          <CopyButton :value="studio.email" label="Copy address" />
        </div>
      </div>
    </section>

    <div class="qh-shell pt-6 pb-16 md:pb-24">
      <div class="grid gap-x-16 gap-y-14 lg:grid-cols-12">
        <div class="min-w-0 lg:col-span-8">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />
        </div>

        <aside class="lg:col-span-4">
          <div class="qh-card p-6 lg:sticky lg:top-28">
            <p class="qh-side-title">Elsewhere</p>

            <dl class="qh-facts mt-3">
              <div v-for="channel in channels" :key="channel.label">
                <dt>{{ channel.label }}</dt>
                <dd>
                  <a
                    :href="channel.href"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="qh-link break-all"
                  >
                    {{ channel.value }}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{{ studio.location }}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
