<script setup lang="ts">
/**
 * Social card template, rendered to PNG at build time by takumi.
 *
 * The renderer supports a subset of CSS: no custom properties, no color-mix,
 * no grid. Everything here is inline flexbox with literal hex values on
 * purpose. Do not refactor this to use the site's design tokens; keep the
 * values in sync with main.css by hand instead.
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
    description: 'Two software engineers building and publishing.',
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
      background-color: #faf9f6;
      color: #14141f;
      padding: 68px;
      font-family: 'Plus Jakarta Sans', sans-serif;
    "
  >
    <div style="display: flex; flex-direction: column; flex: 1; justify-content: center">
      <div
        style="
          display: flex;
          align-self: flex-start;
          background-color: #ece7fe;
          color: #3b1e8f;
          font-size: 22px;
          font-weight: 600;
          padding: 12px 22px;
          border-radius: 999px;
        "
      >
        {{ eyebrow }}
      </div>

      <div
        style="
          display: flex;
          margin-top: 32px;
          font-size: 68px;
          font-weight: 800;
          letter-spacing: -2.5px;
          line-height: 1.06;
          color: #14141f;
          max-width: 980px;
        "
      >
        {{ title }}
      </div>

      <div
        v-if="description"
        style="
          display: flex;
          margin-top: 26px;
          font-size: 27px;
          line-height: 1.45;
          color: #474757;
          max-width: 880px;
        "
      >
        {{ description }}
      </div>
    </div>

    <div
      style="
        display: flex;
        align-items: center;
        justify-content: space-between;
        border-top: 1px solid #e8e5dd;
        padding-top: 30px;
      "
    >
      <div style="display: flex; align-items: center">
        <svg width="42" height="42" viewBox="0 0 32 32" fill="none">
          <circle cx="15" cy="15" r="12.25" stroke="#5b32f0" stroke-width="2.5" />
          <path d="M22.5 22.5 L29.5 29.5" stroke="#5b32f0" stroke-width="2.5" />
          <path
            d="M9.5 8 V22 M20.5 8 V22 M9.5 15 H20.5"
            stroke="#5b32f0"
            stroke-width="2"
          />
        </svg>
        <div
          style="
            display: flex;
            margin-left: 16px;
            font-size: 30px;
            font-weight: 800;
            letter-spacing: -0.8px;
          "
        >
          QH Studios
        </div>
      </div>

      <div style="display: flex; font-size: 22px; font-weight: 600; color: #5f5f72">
        {{ meta }}
      </div>
    </div>
  </div>
</template>
