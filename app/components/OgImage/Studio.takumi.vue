<script setup lang="ts">
/**
 * Social card template, rendered to PNG at build time by satori.
 *
 * Satori supports a subset of CSS: no custom properties, no color-mix, no
 * grid. Everything here is inline flexbox with literal hex values on purpose —
 * do not refactor this to use the site's design tokens.
 */
withDefaults(
  defineProps<{
    title?: string
    description?: string
    eyebrow?: string
    meta?: string
  }>(),
  {
    title: 'QH Studios',
    description: 'Software, research and systems design.',
    eyebrow: 'QH Studios',
    meta: 'qhstudios.dk',
  },
)
</script>

<template>
  <div
    style="
      width: 1200px;
      height: 630px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background-color: #0b0b0f;
      color: #f2f2f5;
      padding: 72px;
      font-family: Inter, sans-serif;
    "
  >
    <!-- Accent rule across the top -->
    <div style="display: flex; width: 100%; height: 4px; background-color: #a79bff" />

    <div style="display: flex; flex-direction: column; flex: 1; justify-content: center">
      <div
        style="
          display: flex;
          font-size: 20px;
          letter-spacing: 4px;
          text-transform: uppercase;
          color: #a79bff;
        "
      >
        {{ eyebrow }}
      </div>

      <div
        style="
          display: flex;
          margin-top: 28px;
          font-size: 72px;
          font-weight: 600;
          letter-spacing: -2.5px;
          line-height: 1.05;
          color: #f2f2f5;
          max-width: 960px;
        "
      >
        {{ title }}
      </div>

      <div
        v-if="description"
        style="
          display: flex;
          margin-top: 28px;
          font-size: 28px;
          line-height: 1.45;
          color: #9b9ba7;
          max-width: 860px;
        "
      >
        {{ description }}
      </div>
    </div>

    <!-- Wordmark row -->
    <div
      style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-top: 1px solid #24242c;
        padding-top: 32px;
      "
    >
      <div style="display: flex; align-items: center">
        <svg width="40" height="40" viewBox="0 0 32 32" fill="none">
          <circle cx="15" cy="15" r="12.25" stroke="#a79bff" stroke-width="2.5" />
          <path d="M22.5 22.5 L29.5 29.5" stroke="#a79bff" stroke-width="2.5" />
          <path
            d="M9.5 8 V22 M20.5 8 V22 M9.5 15 H20.5"
            stroke="#a79bff"
            stroke-width="2"
          />
        </svg>
        <div
          style="
            display: flex;
            margin-left: 16px;
            font-size: 30px;
            font-weight: 600;
            letter-spacing: -1px;
          "
        >
          QH Studios
        </div>
      </div>

      <div style="display: flex; font-size: 22px; letter-spacing: 2px; color: #6c6c7a">
        {{ meta }}
      </div>
    </div>
  </div>
</template>
