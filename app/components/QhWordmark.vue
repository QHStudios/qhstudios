<script setup lang="ts">
/**
 * The wordmark is type, not artwork: "QH" tight and heavy, "STUDIOS" set in
 * letterspaced mono. The accent rule between them is the only ornament.
 */
withDefaults(
  defineProps<{
    variant?: 'full' | 'compact'
    withMark?: boolean
  }>(),
  { variant: 'full', withMark: true },
)

const { studio } = useAppConfig()
</script>

<template>
  <span class="inline-flex items-center gap-2.5 leading-none">
    <QhMark v-if="withMark" :size="variant === 'compact' ? 22 : 26" class="text-accent" />

    <span class="inline-flex items-baseline gap-2">
      <span
        class="font-semibold tracking-[-0.04em]"
        :class="variant === 'compact' ? 'text-lg' : 'text-xl'"
      >
        {{ studio.shortName }}
      </span>

      <span
        v-if="variant === 'full'"
        aria-hidden="true"
        class="hidden h-3 w-px self-center bg-line-strong sm:block"
      />

      <span
        v-if="variant === 'full'"
        class="hidden font-mono text-[0.6875rem] tracking-[0.18em] text-muted uppercase sm:block"
      >
        Studios
      </span>
    </span>
  </span>
</template>
