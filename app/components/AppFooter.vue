<script setup lang="ts">
const { studio, nav, socials } = useAppConfig()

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
  <footer class="qh-container pt-8 pb-10 print:hidden" data-print="hide">
    <div class="qh-card gap-10 rounded-[1.75rem] p-8 shadow-soft md:p-12">
      <div class="grid gap-10 md:grid-cols-12">
        <div class="md:col-span-5">
          <QhWordmark />
          <p class="mt-5 max-w-xs leading-relaxed text-muted">{{ studio.tagline }}</p>
          <p class="mt-6 qh-label">{{ studio.location }}, since {{ studio.founded }}</p>
        </div>

        <nav class="md:col-span-3" aria-label="Footer">
          <p class="qh-label text-ink">Site</p>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in nav" :key="item.to">
              <NuxtLink :to="item.to" class="qh-link text-muted hover:text-ink">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div class="md:col-span-4">
          <p class="qh-label text-ink">Elsewhere</p>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in external" :key="item.href">
              <a
                :href="item.href"
                target="_blank"
                rel="noopener noreferrer"
                class="qh-link text-muted hover:text-ink"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>

          <a
            :href="`mailto:${studio.email}`"
            class="qh-btn qh-btn-primary mt-6"
          >
            Say hello
          </a>
        </div>
      </div>

      <div
        class="mt-10 flex flex-col gap-2 border-t border-line pt-6 text-sm text-faint sm:flex-row sm:items-center sm:justify-between"
      >
        <p>&copy; {{ year }} {{ studio.name }}</p>
        <p>{{ studio.domain }}</p>
      </div>
    </div>
  </footer>
</template>
