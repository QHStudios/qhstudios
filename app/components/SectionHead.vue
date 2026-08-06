<script setup lang="ts">
/**
 * A section opener aligned to the log gutter.
 *
 * It used to carry a zero-padded numeral — "01 Build log" — hung in the same
 * gutter the rows below hang their own numerals in. Two counters, in one
 * column, counting different things: the section head said 01 and the first
 * entry directly under it also said 01, so the page appeared to number the
 * heading as the first item of its own list. Nesting a numbered heading over a
 * numbered list needs the two sequences to look different, and these looked
 * identical.
 *
 * The numeral is gone and the rows keep theirs, because the rows are the thing
 * with an order. What sits in the gutter now is the site's mark: the same
 * accent bar as the wordmark, the row wipe and the current nav item. It holds
 * the column without competing with the numbers under it.
 */
defineProps<{
  title: string
  /** Right-hand link, e.g. "All work". Optional. */
  to?: string
  toLabel?: string
}>()
</script>

<template>
  <div class="qh-grid pt-16 pb-8 md:pt-24 md:pb-10">
    <!-- Baseline-nudged rather than centred: the bar should sit against the
         cap height of the title beside it, not against the middle of a grid
         cell whose height comes from a description that may not exist. -->
    <span aria-hidden="true" class="mt-2.5 hidden h-4 w-[3px] bg-accent md:block" />

    <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
      <div>
        <h2 class="text-2xl font-semibold tracking-[-0.035em] md:text-[1.75rem]">{{ title }}</h2>
        <p v-if="$slots.default" class="mt-3 max-w-2xl text-muted text-pretty">
          <slot />
        </p>
      </div>

      <NuxtLink v-if="to" :to="to" class="qh-mono qh-link shrink-0 hover:text-ink">
        {{ toLabel }}
      </NuxtLink>
    </div>
  </div>
</template>
