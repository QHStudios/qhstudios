<script setup lang="ts">
/**
 * Text-only wordmark. There is still no logo mark: a two-person studio reads
 * more credible with a name set well than with a symbol it has not earned yet.
 *
 * The ornament is a filled block rather than the accent full stop the previous
 * wordmark carried. A full stop is punctuation borrowed as a logo. The block is
 * the same shape and the same colour as the bar that wipes into a build-log row
 * and the rule that marks the current nav item, so the mark is built out of the
 * site's own vocabulary instead of sitting outside it.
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
  <span
    class="inline-flex items-center gap-2.5 font-semibold tracking-[-0.04em] whitespace-nowrap"
    :class="variant === 'compact' ? 'text-base' : 'text-lg'"
  >
    <span aria-hidden="true" class="h-3.5 w-[3px] shrink-0 bg-accent print:bg-black" />
    <span class="text-ink">{{ studio.shortName }}</span>
    <span v-if="variant === 'full'" class="-ml-1 font-normal text-muted">Studios</span>
  </span>
</template>
