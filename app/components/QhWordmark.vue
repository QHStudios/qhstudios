<script setup lang="ts">
/**
 * The wordmark: two overlapping discs and the name.
 *
 * The discs are the studio in one glyph: two engineers, in the site's two
 * colours, and the overlap is where they agree.
 * They are drawn from the same tokens as the rest of the page, so the mark
 * follows the theme without a second asset.
 */
const { studio } = useAppConfig()
</script>

<template>
  <span class="inline-flex items-center gap-2.5 whitespace-nowrap">
    <svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true" class="shrink-0">
      <circle cx="8" cy="8" r="8" fill="var(--qh-iris)" />
      <circle cx="18" cy="8" r="8" fill="var(--qh-ember-display)" fill-opacity="0.88" />
    </svg>
    <span class="font-display text-[1.1875rem] leading-none font-extrabold tracking-[-0.03em] text-ink">
      {{ studio.shortName }}
      <span class="font-semibold text-soft">Studios</span>
    </span>
  </span>
</template>
