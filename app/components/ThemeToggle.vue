<script setup lang="ts">
/**
 * The theme control.
 *
 * Which icon shows is picked by CSS (`.qh-only-light` / `.qh-only-dark`), not
 * by this component's state, so it is already correct in the prerendered HTML
 * before any JavaScript has run. The script here does one job: record the
 * choice. Each icon shows the theme the button switches TO.
 */
const { toggle } = useTheme()
</script>

<template>
  <button type="button" class="qh-btn qh-btn-quiet qh-btn-icon" @click="toggle">
    <span class="qh-only-light">
      <span class="sr-only">Switch to dark theme</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
      </svg>
    </span>
    <span class="qh-only-dark">
      <span class="sr-only">Switch to light theme</span>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </span>
  </button>
</template>
