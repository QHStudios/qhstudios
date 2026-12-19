<script setup lang="ts">
/**
 * The closing invitation. An offer to ask, not a pitch: the studio is not
 * taking client work, so this exists to answer curiosity about what is above
 * it. The address is the largest thing in the panel because it is the one
 * thing anyone reaching this block is looking for.
 */
const { studio } = useAppConfig()
</script>

<template>
  <section class="qh-shell qh-section-tight">
    <div class="qh-panel qh-reveal px-7 py-12 md:px-14 md:py-20">
      <p class="qh-kicker">Contact</p>

      <h2 class="qh-h1 mt-5 max-w-3xl">Ask us how any of it works.</h2>

      <p class="qh-lede mt-6">
        We are not taking on client work, but we are always happy to talk about what we built, why
        we built it that way, and what we would do differently.
      </p>

      <div class="mt-10 flex flex-wrap items-center gap-x-5 gap-y-4">
        <a
          :href="`mailto:${studio.email}`"
          class="qh-link font-display text-[clamp(1.5rem,4.2vw,2.5rem)] leading-tight font-bold tracking-[-0.03em] break-all"
        >
          {{ studio.email }}
        </a>
        <CopyButton :value="studio.email" label="Copy address" />
      </div>
    </div>
  </section>
</template>
