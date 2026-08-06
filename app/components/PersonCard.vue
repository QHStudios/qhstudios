<script setup lang="ts">
import type { PeopleCollectionItem } from '@nuxt/content'

/**
 * A founder as a log row.
 *
 * There is deliberately no initials-in-a-circle fallback anymore. These are two
 * named people with a page each; a generated "MQ" disc where a face should be
 * is the same signal as a stock avatar service, and it made a real person look
 * like placeholder data. When there is no photograph the name simply carries
 * the row, which is what a name is for.
 *
 * A founder with an `avatar` gets it exactly where a project gets its cover:
 * against the right edge, faded into the row. It used to sit in the left gutter
 * as a small square, which made the people list the one list on the site with a
 * different anatomy from every other one.
 */
const props = defineProps<{
  person: PeopleCollectionItem
  /** Position in the list. Zero-padded for the gutter; omit to hide the index. */
  index?: number
}>()

const avatar = computed(() => props.person.avatar)
</script>

<template>
  <NuxtLink :to="`/${person.slug}`" class="qh-row" :class="avatar && 'qh-row-has-media'">
    <!--
      Same frame-and-picture structure as ProjectCard, and the same reason for a
      plain <img>: the site prerenders with no server, and the default image
      provider rewrites sources to /_ipx/… URLs that need one.

      `qh-row-media-face` shifts the crop up. The slot is wide and short and a
      portrait is square, so a centred crop takes a band across the chin.

      Decorative, like the covers. At this size and opacity the picture is
      atmosphere rather than a portrait you could identify anyone from, and the
      row states whose row it is in text directly beside it.
    -->
    <span v-if="avatar" class="qh-row-media qh-row-media-face" aria-hidden="true">
      <img :src="avatar" alt="" loading="lazy" decoding="async">
    </span>

    <div class="qh-grid">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-3 md:flex-col md:items-start">
        <span v-if="index !== undefined" class="qh-index">
          {{ String(index).padStart(2, '0') }}
        </span>
      </div>

      <div>
        <p class="qh-mono">{{ person.role }}</p>

        <h3 class="qh-row-title mt-3">{{ person.name }}</h3>

        <p class="mt-4 max-w-2xl text-muted text-pretty">{{ person.summary }}</p>

        <div v-if="person.focus?.length" class="qh-tags qh-mono mt-5">
          <span v-for="item in person.focus ?? []" :key="item">{{ item }}</span>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>
