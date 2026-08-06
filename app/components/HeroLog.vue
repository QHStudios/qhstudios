<script setup lang="ts">
import type { ProjectsCollectionItem } from '@nuxt/content'
/*
 * Imported as a component rather than named as a string in `:is`.
 * `<component :is="'NuxtLink'">` resolves through the global component
 * registry, which NuxtLink is not in during prerender — it renders the literal
 * tag `<NuxtLink>` into the static HTML, and the frame is then unclickable
 * until hydration replaces it. Passing the component itself cannot fail that
 * way.
 */
import { NuxtLink } from '#components'

/**
 * The live band under the hero headline.
 *
 * The first screen used to be a headline, a sentence about the studio and two
 * buttons — a description of a build log, sitting above the build log. This is
 * the log itself, one entry at a time, advancing on its own. The claim the
 * hero was making in prose ("there is work here, and one of it is moving") is
 * made by the thing moving instead.
 *
 * The interaction contract, in full:
 *
 * - It advances every `dwell` ms, and the current tick fills over exactly that
 *   interval, so the next advance is visible before it happens. That fill is
 *   the band's only ambient motion; the NOW mark beside it used to blink too,
 *   which was two things signalling "live" and one of them animating in the
 *   corner of your eye while you read the other.
 * - It stops the moment you engage — pointer over the band, or focus inside it
 *   — and resumes when you leave. Reading something that slides away mid-
 *   sentence is the failure mode every auto-rotating hero has, and pausing is
 *   the entire fix.
 * - It never starts under `prefers-reduced-motion`. The ticks stay, so the
 *   band is still fully navigable; it just does not move by itself.
 * - It is keyboard-operable regardless: the ticks are real buttons, and the
 *   non-current frames are `visibility: hidden`, so their links are out of the
 *   tab order rather than focusable-but-invisible.
 *
 * It renders frame 0 on the server, so a prerendered page is correct and
 * complete before any JavaScript arrives, and the timer is the only thing
 * hydration adds.
 */
const props = withDefaults(
  defineProps<{
    projects: ProjectsCollectionItem[]
    /** Ms each entry holds before the band advances. */
    dwell?: number
    /** Most entries to cycle. Beyond four the counter stops meaning anything. */
    limit?: number
  }>(),
  { dwell: 5000, limit: 4 },
)

const { statusLabel, isActive, isUpcoming, hasPage } = useProject()

/**
 * Open work first, then the most recent finished work. The band is answering
 * "what is happening now", so an unbuilt project outranks a finished one even
 * though the finished one has more to read.
 */
const entries = computed(() => {
  const all = props.projects ?? []
  const open = all.filter((p) => isUpcoming(p.status) || isActive(p.status))
  const rest = all.filter((p) => !isUpcoming(p.status) && !isActive(p.status))
  return [...open, ...rest].slice(0, props.limit)
})

const count = computed(() => entries.value.length)
const current = ref(0)

/**
 * Whether the timer is allowed to run at all. False on the server and until
 * mounted, so the markup the crawler and the first paint see is frame 0 with
 * no dwell animation half-drawn across it.
 */
const running = ref(false)
const paused = ref(false)

let timer: ReturnType<typeof setInterval> | undefined

function stop() {
  if (timer) clearInterval(timer)
  timer = undefined
}

function start() {
  stop()
  if (!running.value || paused.value || count.value < 2) return
  timer = setInterval(() => {
    current.value = (current.value + 1) % count.value
  }, props.dwell)
}

/** A tick press. Restarts the dwell rather than leaving a stub of the old one. */
function go(index: number) {
  current.value = index
  start()
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  running.value = true
  start()
})

onBeforeUnmount(stop)

watch(paused, start)
watch(count, () => {
  if (current.value >= count.value) current.value = 0
  start()
})

/**
 * `focusout` bubbles, and it fires when focus moves between two elements that
 * are both inside the band — tabbing from one tick to the next. Treating that
 * as "the reader left" unpauses and immediately repauses, which restarts the
 * dwell animation mid-keystroke. Only a move to somewhere outside counts.
 */
function onFocusOut(event: FocusEvent) {
  const band = event.currentTarget as HTMLElement | null
  const next = event.relatedTarget as Node | null
  if (band && next && band.contains(next)) return
  paused.value = false
}

const pad = (n: number) => String(n).padStart(2, '0')
</script>

<template>
  <section
    v-if="count"
    class="qh-shell py-8 md:py-10"
    aria-label="Current work"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
    @focusin="paused = true"
    @focusout="onFocusOut"
  >
    <div class="qh-grid md:grid-cols-[var(--qh-gutter)_1fr_auto]">
      <!-- The gutter: the same column every other list on the site hangs its
           metadata in, so the band lines up with the log below it. -->
      <div class="flex items-center gap-4 md:flex-col md:items-start md:gap-3">
        <span class="flex items-center gap-2">
          <span aria-hidden="true" class="qh-ticker-dot" />
          <span class="qh-mono">Now</span>
        </span>
        <span class="qh-mono qh-mono-faint">{{ pad(current + 1) }} / {{ pad(count) }}</span>
      </div>

      <div class="qh-ticker-stack">
        <component
          :is="hasPage(entry) ? NuxtLink : 'div'"
          v-for="(entry, i) in entries"
          :key="entry.id"
          :to="hasPage(entry) ? entry.path : undefined"
          class="qh-ticker-item block"
          :data-current="i === current ? '' : undefined"
        >
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span
              class="qh-status"
              :class="[
                isActive(entry.status) && 'qh-status-active',
                isUpcoming(entry.status) && 'qh-status-upcoming',
              ]"
            >
              {{ statusLabel[entry.status ?? 'archived'] }}
            </span>
            <span class="qh-mono">{{ entry.year }}</span>
            <span v-if="entry.kind" class="qh-mono qh-mono-faint">{{ entry.kind }}</span>
          </div>

          <h2
            class="mt-4 max-w-2xl text-xl leading-[1.15] font-semibold tracking-[-0.03em] text-pretty md:text-2xl"
          >
            {{ entry.title }}
          </h2>

          <p class="mt-3 max-w-xl text-muted text-pretty">{{ entry.summary }}</p>
        </component>
      </div>

      <!-- Ticks. Vertical beside the entry on wide screens, horizontal under
           the gutter on narrow ones, where a column of them would push the
           band twice as tall as the text it belongs to. -->
      <div class="-ml-1.5 mt-5 flex md:mt-0 md:-ml-0 md:flex-col" data-print="hide">
        <button
          v-for="(entry, i) in entries"
          :key="entry.id"
          type="button"
          class="qh-ticker-tick"
          :aria-current="i === current ? 'true' : undefined"
          @click="go(i)"
        >
          <span class="sr-only">Show {{ entry.title }}</span>
          <span
            v-if="i === current && running && !paused"
            :key="current"
            aria-hidden="true"
            class="qh-ticker-fill"
            :style="{ '--qh-ticker-dwell': `${dwell}ms` }"
          />
        </button>
      </div>
    </div>
  </section>
</template>
