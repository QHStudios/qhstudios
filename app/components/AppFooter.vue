<script setup lang="ts">
/** A colophon, not a sitemap: the mark, two short lists and a line. */
const { studio, nav, socials } = useAppConfig()

const year = new Date().getFullYear()

const external = computed(() =>
  Object.entries(socials)
    .filter(([, href]) => Boolean(href))
    .map(([key, href]) => ({
      key,
      // Show the address itself rather than the word "Email": it is the one
      // link here worth reading before clicking.
      label: key === 'email' ? studio.email : key === 'github' ? 'GitHub' : key.charAt(0).toUpperCase() + key.slice(1),
      href: href as string,
    })),
)
</script>

<template>
  <footer class="mt-8 border-t border-line print:hidden" data-print="hide">
    <div class="qh-shell py-14">
      <div class="grid gap-10 sm:grid-cols-2 md:grid-cols-[1fr_auto_auto] md:gap-20">
        <div>
          <QhWordmark />
          <p class="mt-4 max-w-[22rem] text-body">{{ studio.tagline }}</p>
        </div>

        <nav aria-label="Footer">
          <p class="qh-side-title">Site</p>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in nav" :key="item.to">
              <NuxtLink :to="item.to" class="text-body transition-colors hover:text-ink">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div>
          <p class="qh-side-title">Elsewhere</p>
          <ul class="mt-4 space-y-2.5">
            <li v-for="item in external" :key="item.href">
              <a
                :href="item.href"
                :target="item.key === 'email' ? undefined : '_blank'"
                :rel="item.key === 'email' ? undefined : 'noopener noreferrer'"
                class="text-body transition-colors hover:text-ink"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="qh-meta mt-14 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <p>&copy; {{ year }} {{ studio.name }}</p>
        <p>{{ studio.location }}, since {{ studio.founded }}</p>
      </div>
    </div>
  </footer>
</template>
