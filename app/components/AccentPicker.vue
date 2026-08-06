<script setup lang="ts">
/**
 * The signal-colour control: five squares, one per palette.
 *
 * Buttons rather than a select, because the choice *is* the colour — a dropdown
 * listing the word "Emerald" makes you commit before you can see what you are
 * committing to. Five is few enough to show all of them at once, which is the
 * only reason showing all of them is the right call.
 *
 * Which one is current is drawn by CSS from `<html data-accent>`, so it is
 * already correct in the prerendered HTML before any JavaScript runs. See
 * `.qh-swatch` in main.css.
 */
const { accent, accents, set } = useAccent()
</script>

<template>
  <div class="qh-accent-picker" role="group" aria-label="Accent colour">
    <button
      v-for="option in accents"
      :key="option.value"
      type="button"
      class="qh-swatch"
      :data-accent="option.value"
      :aria-pressed="accent === option.value"
      @click="set(option.value)"
    >
      <span class="sr-only">{{ option.label }}</span>
    </button>
  </div>
</template>
