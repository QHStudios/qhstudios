<script setup lang="ts">
/**
 * Social card template, rendered to PNG at build time by takumi.
 *
 * The renderer supports a subset of CSS: no custom properties, no color-mix,
 * no grid. Everything here is inline flexbox with literal hex values on
 * purpose. Do not refactor this to use the site's design tokens; keep the
 * values in sync with main.css by hand instead (these are the dark-theme
 * values: ground #0c0d10, iris #a09bff, ember #ff7a45).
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
    description: 'Two engineers. One long argument.',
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
      background-color: #0c0d10;
      color: #f2f3f5;
      padding: 68px;
      font-family: 'Geist', sans-serif;
    "
  >
    <div style="display: flex; flex-direction: column; flex: 1; justify-content: center">
      <div style="display: flex; align-items: center">
        <div style="display: flex; width: 14px; height: 14px; border-radius: 7px; background-color: #a09bff" />
        <div
          style="
            display: flex;
            margin-left: 14px;
            font-family: 'Geist Mono', monospace;
            font-size: 20px;
            font-weight: 500;
            letter-spacing: 1.8px;
            text-transform: uppercase;
            color: #969ca8;
          "
        >
          {{ eyebrow }}
        </div>
      </div>

      <div
        style="
          display: flex;
          margin-top: 30px;
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 66px;
          font-weight: 700;
          letter-spacing: -2.4px;
          line-height: 1.05;
          color: #f2f3f5;
          max-width: 1020px;
        "
      >
        {{ title }}
      </div>

      <div
        v-if="description"
        style="
          display: flex;
          margin-top: 26px;
          font-size: 26px;
          line-height: 1.45;
          color: #c3c7d0;
          max-width: 900px;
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
        border-top: 1px solid #252830;
        padding-top: 30px;
      "
    >
      <div style="display: flex; align-items: center">
        <div style="display: flex; width: 30px; height: 30px; border-radius: 15px; background-color: #a09bff" />
        <div
          style="
            display: flex;
            width: 30px;
            height: 30px;
            margin-left: -11px;
            border-radius: 15px;
            background-color: #ff7a45;
          "
        />
        <div
          style="
            display: flex;
            margin-left: 16px;
            font-family: 'Bricolage Grotesque', sans-serif;
            font-size: 30px;
            font-weight: 800;
            letter-spacing: -1px;
          "
        >
          QH
        </div>
        <div
          style="
            display: flex;
            margin-left: 9px;
            font-family: 'Bricolage Grotesque', sans-serif;
            font-size: 30px;
            font-weight: 600;
            letter-spacing: -1px;
            color: #969ca8;
          "
        >
          Studios
        </div>
      </div>

      <div
        style="
          display: flex;
          font-family: 'Geist Mono', monospace;
          font-size: 20px;
          font-weight: 500;
          letter-spacing: 0.9px;
          color: #969ca8;
        "
      >
        {{ meta }}
      </div>
    </div>
  </div>
</template>
