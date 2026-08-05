<script setup lang="ts">
/**
 * Text-only wordmark. There used to be a QH monogram beside it; a two-person
 * studio reads more credible with a name set well than with a logo mark it has
 * not earned yet, and the mark competed with the "QH" it sat next to.
 *
 * The accent full stop is the only ornament, and it is the same device the page
 * headlines use.
 */
withDefaults(
  defineProps<{
    variant?: 'full' | 'compact'
  }>(),
  { variant: 'full' },
)

const { studio } = useAppConfig()
</script>

<template>
  <!--
    The full stop hangs off the last word, never off the lockup, so it reads as
    punctuation rather than as a stray dot.
  -->
  <span
    class="font-extrabold tracking-[-0.03em] whitespace-nowrap"
    :class="variant === 'compact' ? 'text-lg' : 'text-xl'"
  >
    <span>{{ studio.shortName }}</span>
    <span v-if="variant === 'full'" class="ml-1.5 font-semibold text-muted">
      Studios<span class="text-accent" aria-hidden="true">.</span>
    </span>
    <span v-else class="text-accent" aria-hidden="true">.</span>
  </span>
</template>
