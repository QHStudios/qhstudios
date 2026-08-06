<script setup lang="ts">
/**
 * Social card template, rendered to PNG at build time by takumi.
 *
 * The renderer supports a subset of CSS: no custom properties, no color-mix,
 * no grid. Everything here is inline flexbox with literal hex values on
 * purpose. Do not refactor this to use the site's design tokens; keep the
 * values in sync with main.css by hand instead.
 *
 * Grain is deliberately absent: it is a screen effect, and at OG-card scale in
 * a feed it would only read as compression noise.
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
    description: 'Two engineers building systems, and a game.',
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
      background-color: #1c1b19;
      color: #f4f2ee;
      padding: 68px;
      font-family: 'Archivo', sans-serif;
    "
  >
    <div style="display: flex; flex-direction: column; flex: 1; justify-content: center">
      <div style="display: flex; align-items: center">
        <div style="display: flex; width: 40px; height: 1px; background-color: #ff5c33" />
        <div
          style="
            display: flex;
            margin-left: 16px;
            font-family: 'JetBrains Mono', monospace;
            font-size: 20px;
            font-weight: 500;
            letter-spacing: 1.1px;
            text-transform: uppercase;
            color: #a49c90;
          "
        >
          {{ eyebrow }}
        </div>
      </div>

      <div
        style="
          display: flex;
          margin-top: 34px;
          font-size: 68px;
          font-weight: 600;
          letter-spacing: -2px;
          line-height: 1.04;
          color: #f4f2ee;
          max-width: 990px;
        "
      >
        {{ title }}
      </div>

      <div
        v-if="description"
        style="
          display: flex;
          margin-top: 28px;
          font-size: 26px;
          line-height: 1.45;
          color: #cdc7bd;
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
        border-top: 1px solid #2b2926;
        padding-top: 30px;
      "
    >
      <div style="display: flex; align-items: center">
        <div style="display: flex; width: 5px; height: 26px; background-color: #ff5c33" />
        <div
          style="
            display: flex;
            margin-left: 14px;
            font-size: 28px;
            font-weight: 600;
            letter-spacing: -1.1px;
          "
        >
          QH
        </div>
        <div
          style="
            display: flex;
            margin-left: 10px;
            font-size: 28px;
            font-weight: 400;
            letter-spacing: -1.1px;
            color: #cdc7bd;
          "
        >
          Studios
        </div>
      </div>

      <div
        style="
          display: flex;
          font-family: 'JetBrains Mono', monospace;
          font-size: 20px;
          font-weight: 500;
          letter-spacing: 0.9px;
          color: #a49c90;
        "
      >
        {{ meta }}
      </div>
    </div>
  </div>
</template>
