<script setup lang="ts">
/**
 * The theme control. Named in words rather than drawn as a sun and a moon: the
 * header already made this call once for the menu button, and a two-glyph
 * icon toggle is a thing you have to learn before you can read it.
 *
 * The label is picked by CSS (`.qh-only-light` / `.qh-only-dark`), not by this
 * component's state, so it is already correct in the prerendered HTML before
 * any JavaScript has run. The script here does one job: record the choice.
 */
const { toggle } = useTheme()
</script>

<template>
  <!--
    No accent mark on this one, deliberately. The signal colour means active,
    current, or where you are, and a control for changing the lighting is none
    of those.
  -->
  <button type="button" class="qh-btn qh-btn-quiet" @click="toggle">
    <!-- Each label names the theme it switches TO, the same way the menu
         button is labelled with what pressing it does. -->
    <span class="qh-only-dark"><span class="sr-only">Switch to </span>Light</span>
    <span class="qh-only-light"><span class="sr-only">Switch to </span>Dark</span>
  </button>
</template>
