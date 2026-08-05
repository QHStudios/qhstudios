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
      background-color: #f7f6f3;
      color: #15181c;
      padding: 68px;
      font-family: 'Plus Jakarta Sans', sans-serif;
    "
  >
    <div style="display: flex; flex-direction: column; flex: 1; justify-content: center">
      <div
        style="
          display: flex;
          align-self: flex-start;
          background-color: #e5ecf6;
          color: #14509a;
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
          color: #15181c;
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
          color: #454b53;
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
        border-top: 1px solid #e3e1da;
        padding-top: 30px;
      "
    >
      <div
        style="
          display: flex;
          align-items: baseline;
          font-size: 30px;
          font-weight: 800;
          letter-spacing: -0.8px;
        "
      >
        <div style="display: flex">QH</div>
        <div style="display: flex; margin-left: 9px; font-weight: 600; color: #454b53">
          Studios
        </div>
        <div style="display: flex; color: #14509a">.</div>
      </div>

      <div style="display: flex; font-size: 22px; font-weight: 600; color: #5d646c">
        {{ meta }}
      </div>
    </div>
  </div>
</template>
