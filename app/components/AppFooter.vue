<script setup lang="ts">
const { studio, nav, footerLinks, socials } = useAppConfig()

const year = new Date().getFullYear()

const external = computed(() =>
  Object.entries(socials)
    .filter(([, href]) => Boolean(href))
    .map(([key, href]) => ({
      label: key === 'email' ? 'Email' : key.charAt(0).toUpperCase() + key.slice(1),
      href: href as string,
    })),
)
</script>

<template>
  <footer class="mt-28 border-t border-line print:hidden" data-print="hide">
    <div class="qh-container py-14">
      <div class="grid gap-12 md:grid-cols-12">
        <div class="md:col-span-5">
          <QhWordmark />
          <p class="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            {{ studio.tagline }}
          </p>
          <p class="mt-6 qh-label">
            {{ studio.location }} · Est. {{ studio.founded }}
          </p>
        </div>

        <nav class="md:col-span-3" aria-label="Footer">
          <p class="qh-label">Index</p>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in [...nav, ...footerLinks]" :key="item.to">
              <NuxtLink :to="item.to" class="qh-link text-sm text-muted hover:text-text">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div class="md:col-span-4">
          <p class="qh-label">Elsewhere</p>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in external" :key="item.href">
              <a
                :href="item.href"
                target="_blank"
                rel="noopener noreferrer"
                class="qh-link text-sm text-muted hover:text-text"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>

          <a
            :href="`mailto:${studio.email}`"
            class="qh-link mt-6 inline-block font-mono text-sm text-text"
          >
            {{ studio.email }}
          </a>
        </div>
      </div>

      <div
        class="mt-14 flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="qh-label">© {{ year }} {{ studio.name }}</p>
        <p class="qh-label">{{ studio.domain }}</p>
      </div>
    </div>
  </footer>
</template>
