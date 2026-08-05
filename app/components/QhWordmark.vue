<script setup lang="ts">
/** Mark plus name. One typeface, no letterspaced mono. */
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
    <QhMark v-if="withMark" :size="variant === 'compact' ? 24 : 28" class="text-accent" />

    <span
      class="font-extrabold tracking-[-0.03em]"
      :class="variant === 'compact' ? 'text-lg' : 'text-xl'"
    >
      {{ studio.shortName }}
      <span class="font-semibold text-muted">{{ variant === 'full' ? 'Studios' : '' }}</span>
    </span>
  </span>
</template>
