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

    <!--
      The address is the page. It is set at display size on the accent, because
      it is the single thing anyone arriving here is looking for, and the rest
      of the channels are listed under it rather than competing with it.
    -->
    <section class="qh-shell pt-14 pb-4 md:pt-20">
      <p class="qh-mono">Email</p>
      <a
        :href="`mailto:${studio.email}`"
        class="qh-link mt-4 inline-block text-[clamp(1.5rem,4.5vw,3rem)] leading-tight font-medium tracking-[-0.04em] break-all text-accent"
      >
        {{ studio.email }}
      </a>
    </section>

    <div class="qh-shell pt-12 pb-8 md:pt-16">
      <div class="grid gap-14 md:grid-cols-12 md:gap-16">
        <div class="md:col-span-7 lg:col-span-8">
          <ContentRenderer v-if="page" :value="page" class="qh-prose" />
        </div>

        <aside class="md:col-span-5 lg:col-span-4">
          <div class="sticky top-24">
            <p class="qh-mono border-b border-line-strong pb-3">Elsewhere</p>

            <dl>
              <div
                v-for="channel in channels.slice(1)"
                :key="channel.label"
                class="border-b border-line py-3"
              >
                <dt class="qh-mono">{{ channel.label }}</dt>
                <dd class="mt-1.5">
                  <a
                    :href="channel.href"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="qh-link font-mono text-sm break-all hover:text-accent"
                  >
                    {{ channel.value }}
                  </a>
                </dd>
              </div>
              <div class="border-b border-line py-3">
                <dt class="qh-mono">Location</dt>
                <dd class="mt-1.5 font-mono text-sm">{{ studio.location }}</dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>
