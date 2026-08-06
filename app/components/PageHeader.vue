<script setup lang="ts">
/**
 * Page masthead. The eyebrow used to be a filled pill above the title — the
 * stock ornament that announces nothing. It is now set in the site's mono
 * voice, which is where every other label lives, and the rule underneath does
 * the separating that the pill's background was standing in for.
 *
 * `.qh-enter` staggers the direct children in on load. It is a CSS animation,
 * not a scroll observer, so the masthead is never hidden waiting for JS.
 */
defineProps<{
  eyebrow?: string
  title: string
  lead?: string
  meta?: string
}>()
</script>

<template>
  <div>
    <header class="qh-shell qh-enter pt-14 pb-14 md:pt-20 md:pb-20">
      <p v-if="eyebrow" class="qh-mono">{{ eyebrow }}</p>

      <h1 class="qh-display mt-6 max-w-4xl text-[clamp(2.25rem,5.6vw,3.75rem)]">
        {{ title }}
      </h1>

      <p v-if="lead" class="qh-lede mt-7 text-muted">
        {{ lead }}
      </p>

      <p v-if="meta" class="qh-mono mt-8">{{ meta }}</p>

      <slot />
    </header>

    <hr class="qh-rule qh-rule-strong" />
  </div>
</template>
