<script setup lang="ts">
interface CvEntry {
  title: string
  org?: string
  location?: string
  start?: string
  end?: string
  summary?: string
  bullets?: string[]
  tags?: string[]
  href?: string
}

defineProps<{
  title: string
  kind: 'timeline' | 'list' | 'grid'
  entries: CvEntry[]
}>()

const { range } = useFormat()

/**
 * CV entries link to both outside sites and to pages on this site (a thesis
 * links to its paper page). Internal links must route through NuxtLink so they
 * stay a client-side navigation rather than a new tab and a full page load.
 */
function isInternal(href: string) {
  return href.startsWith('/')
}
</script>

<template>
  <section class="qh-print-keep">
    <h2 class="text-xl font-extrabold tracking-[-0.02em] print:text-[12pt]">{{ title }}</h2>

    <!-- Timeline: dated roles, degrees, publications -->
    <div v-if="kind === 'timeline'" class="mt-6 space-y-7 print:mt-3 print:space-y-4">
      <div
        v-for="(entry, i) in entries"
        :key="`${entry.title}-${i}`"
        class="qh-print-keep grid gap-x-8 gap-y-2 md:grid-cols-[9rem_1fr] print:grid-cols-[7rem_1fr] print:gap-y-1"
      >
        <p class="font-semibold text-faint tabular-nums md:pt-0.5 print:text-[9pt]">
          {{ range(entry.start, entry.end) }}
        </p>

        <div>
          <h3 class="leading-snug font-bold print:text-[11pt]">
            <template v-if="entry.href">
              <NuxtLink v-if="isInternal(entry.href)" :to="entry.href" class="qh-link">
                {{ entry.title }}
              </NuxtLink>
              <a
                v-else
                :href="entry.href"
                target="_blank"
                rel="noopener noreferrer"
                class="qh-link"
              >
                {{ entry.title }}
              </a>
            </template>
            <template v-else>{{ entry.title }}</template>
          </h3>

          <p v-if="entry.org || entry.location" class="mt-1 text-muted print:text-[9.5pt]">
            <span v-if="entry.org">{{ entry.org }}</span>
            <span v-if="entry.org && entry.location" class="text-faint"> &middot; </span>
            <span v-if="entry.location" class="text-faint">{{ entry.location }}</span>
          </p>

          <p
            v-if="entry.summary"
            class="mt-2.5 max-w-[62ch] leading-relaxed text-muted text-pretty print:mt-1 print:text-[9.5pt]"
          >
            {{ entry.summary }}
          </p>

          <ul v-if="entry.bullets?.length" class="mt-3 space-y-1.5 print:mt-1 print:space-y-0.5">
            <li
              v-for="bullet in entry.bullets"
              :key="bullet"
              class="relative max-w-[62ch] pl-5 leading-relaxed text-muted text-pretty print:text-[9.5pt]"
            >
              <span
                class="absolute top-[0.6em] left-1 size-1.5 rounded-full bg-accent print:bg-black"
                aria-hidden="true"
              />
              {{ bullet }}
            </li>
          </ul>

          <div v-if="entry.tags?.length" class="mt-3 flex flex-wrap gap-2 print:mt-1 print:gap-1">
            <span
              v-for="tag in entry.tags"
              :key="tag"
              class="qh-pill print:px-1 print:py-0 print:text-[8pt]"
            >
              {{ tag }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- List: awards, service, talks -->
    <ul v-else-if="kind === 'list'" class="mt-5 space-y-3 print:mt-2 print:space-y-1.5">
      <li
        v-for="(entry, i) in entries"
        :key="`${entry.title}-${i}`"
        class="qh-print-keep flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"
      >
        <div>
          <span class="font-bold print:text-[10pt]">
            <template v-if="entry.href">
              <NuxtLink v-if="isInternal(entry.href)" :to="entry.href" class="qh-link">
                {{ entry.title }}
              </NuxtLink>
              <a
                v-else
                :href="entry.href"
                target="_blank"
                rel="noopener noreferrer"
                class="qh-link"
              >
                {{ entry.title }}
              </a>
            </template>
            <template v-else>{{ entry.title }}</template>
          </span>
          <span v-if="entry.org" class="ml-2 text-muted print:text-[9.5pt]">{{ entry.org }}</span>
        </div>
        <span class="font-semibold text-faint tabular-nums print:text-[9pt]">
          {{ range(entry.start, entry.end) }}
        </span>
      </li>
    </ul>

    <!-- Grid: short, uniform items -->
    <div v-else class="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 print:mt-2 print:gap-y-2">
      <div v-for="(entry, i) in entries" :key="`${entry.title}-${i}`" class="qh-print-keep">
        <p class="font-bold print:text-[10pt]">{{ entry.title }}</p>
        <p v-if="entry.summary" class="mt-1 text-muted print:text-[9.5pt]">{{ entry.summary }}</p>
      </div>
    </div>
  </section>
</template>
