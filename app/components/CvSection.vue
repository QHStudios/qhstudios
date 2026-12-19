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

const { range, shortDate } = useFormat()

/**
 * CV entries link to both outside sites and to pages on this site. Internal
 * links must route through NuxtLink so they stay a client-side navigation
 * rather than a new tab and a full page load.
 */
function isInternal(href: string) {
  return href.startsWith('/')
}
</script>

<template>
  <section>
    <h3 class="qh-side-title border-b border-line-strong pb-3 print:text-[11pt]">{{ title }}</h3>

    <!-- Timeline: dated roles, degrees -->
    <div v-if="kind === 'timeline'">
      <div
        v-for="(entry, i) in entries"
        :key="`${entry.title}-${i}`"
        class="qh-print-keep grid gap-x-8 gap-y-2 border-b border-line py-7 md:grid-cols-[9.5rem_1fr] print:py-2"
      >
        <p class="qh-data md:pt-1 print:text-[9pt]">
          {{ range(entry.start, entry.end) }}
        </p>

        <div>
          <h4 class="font-sans text-lg leading-snug font-semibold tracking-normal print:text-[11pt]">
            <template v-if="entry.href">
              <NuxtLink v-if="isInternal(entry.href)" :to="entry.href" class="qh-link">
                {{ entry.title }}
              </NuxtLink>
              <a v-else :href="entry.href" target="_blank" rel="noopener noreferrer" class="qh-link">
                {{ entry.title }}
              </a>
            </template>
            <template v-else>{{ entry.title }}</template>
          </h4>

          <p v-if="entry.org || entry.location" class="mt-1 text-body print:text-[9.5pt]">
            <span v-if="entry.org" class="font-medium">{{ entry.org }}</span>
            <span v-if="entry.org && entry.location" class="text-soft"> &middot; </span>
            <span v-if="entry.location" class="text-soft">{{ entry.location }}</span>
          </p>

          <p
            v-if="entry.summary"
            class="mt-3 max-w-[62ch] text-body text-pretty print:mt-1 print:text-[9.5pt]"
          >
            {{ entry.summary }}
          </p>

          <ul v-if="entry.bullets?.length" class="mt-3.5 space-y-2 print:mt-1 print:space-y-0.5">
            <li
              v-for="bullet in entry.bullets"
              :key="bullet"
              class="relative max-w-[64ch] pl-6 text-body text-pretty print:text-[9.5pt]"
            >
              <span
                class="absolute top-[0.68em] left-0.5 size-1.5 rounded-full bg-tone print:bg-black"
                aria-hidden="true"
              />
              {{ bullet }}
            </li>
          </ul>

          <div v-if="entry.tags?.length" class="mt-4 flex flex-wrap gap-1.5 print:mt-1">
            <span v-for="tag in entry.tags" :key="tag" class="qh-chip print:text-[8pt]">
              {{ tag }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- List: publications, awards, talks -->
    <ul v-else-if="kind === 'list'">
      <li
        v-for="(entry, i) in entries"
        :key="`${entry.title}-${i}`"
        class="qh-print-keep grid gap-x-8 gap-y-2 border-b border-line py-6 md:grid-cols-[9.5rem_1fr] print:py-2"
      >
        <p class="qh-data md:pt-1 print:text-[9pt]">
          {{ entry.end ? range(entry.start, entry.end) : shortDate(entry.start) }}
        </p>
        <div>
          <p class="max-w-[62ch] leading-snug font-semibold print:text-[10pt]">
            <template v-if="entry.href">
              <NuxtLink v-if="isInternal(entry.href)" :to="entry.href" class="qh-link">
                {{ entry.title }}
              </NuxtLink>
              <a v-else :href="entry.href" target="_blank" rel="noopener noreferrer" class="qh-link">
                {{ entry.title }}
              </a>
            </template>
            <template v-else>{{ entry.title }}</template>
          </p>
          <p v-if="entry.org" class="mt-1.5 text-body print:text-[9.5pt]">{{ entry.org }}</p>
        </div>
      </li>
    </ul>

    <!-- Grid: short, uniform items -->
    <div v-else class="grid sm:grid-cols-2">
      <div
        v-for="(entry, i) in entries"
        :key="`${entry.title}-${i}`"
        class="qh-print-keep border-b border-line py-4 sm:odd:pr-8 print:py-1"
      >
        <p class="font-semibold print:text-[10pt]">{{ entry.title }}</p>
        <p v-if="entry.summary" class="mt-1 text-body print:text-[9.5pt]">{{ entry.summary }}</p>
      </div>
    </div>
  </section>
</template>
