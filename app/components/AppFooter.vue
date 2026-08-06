<script setup lang="ts">
/**
 * A colophon, not a sitemap. The previous footer was the generated default:
 * link columns for a site with three pages, a repeated "Say hello" CTA and a
 * boxed card around the lot. This is built from what the site actually has —
 * two short lists and a line.
 */
const { studio, nav, socials } = useAppConfig()

const year = new Date().getFullYear()

const external = computed(() =>
  Object.entries(socials)
    .filter(([, href]) => Boolean(href))
    .map(([key, href]) => ({
      key,
      // Show the address itself rather than the word "Email": it is the one
      // link on the page worth reading before clicking.
      label: key === 'email' ? studio.email : key.charAt(0).toUpperCase() + key.slice(1),
      href: href as string,
    })),
)
</script>

<template>
  <footer class="mt-24 print:hidden" data-print="hide">
    <hr class="qh-rule" />

    <div class="qh-shell py-12">
      <div class="grid gap-10 sm:grid-cols-2 md:grid-cols-[1fr_auto_auto] md:gap-16">
        <div>
          <QhWordmark />
          <p class="mt-4 max-w-[22rem] text-muted">{{ studio.tagline }}</p>
        </div>

        <nav aria-label="Footer">
          <p class="qh-mono">Index</p>
          <ul class="mt-4 space-y-2">
            <li v-for="item in nav" :key="item.to">
              <NuxtLink :to="item.to" class="qh-link text-muted hover:text-ink">
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div>
          <p class="qh-mono">Elsewhere</p>
          <ul class="mt-4 space-y-2">
            <li v-for="item in external" :key="item.href">
              <a
                :href="item.href"
                :target="item.key === 'email' ? undefined : '_blank'"
                :rel="item.key === 'email' ? undefined : 'noopener noreferrer'"
                class="qh-link text-muted hover:text-ink"
              >
                {{ item.label }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        class="mt-14 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between"
      >
        <p class="qh-mono">&copy; {{ year }} {{ studio.name }}</p>
        <p class="qh-mono">{{ studio.location }} / {{ studio.founded }}</p>
        <p class="qh-mono">{{ studio.domain }}</p>
      </div>
    </div>
  </footer>
</template>
