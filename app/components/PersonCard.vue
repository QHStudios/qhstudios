<script setup lang="ts">
import type { PeopleCollectionItem } from '@nuxt/content'

/**
 * A founder as a card: portrait, role, one paragraph, and what they work on.
 *
 * With no `avatar` the frame shows the studio's discs instead. That is a
 * designed stand-in, not a generated initials badge pretending to be a face.
 */
const props = defineProps<{
  person: PeopleCollectionItem
}>()

const firstName = computed(() => props.person.name.split(' ')[0])
</script>

<template>
  <NuxtLink
    :to="`/${person.slug}`"
    class="qh-card qh-card-link group flex flex-col overflow-hidden sm:flex-row"
  >
    <!-- Decorative: the card names the person in text directly beside it. -->
    <div
      class="qh-media aspect-[4/3] shrink-0 sm:aspect-auto sm:min-h-[21rem] sm:w-[40%]"
      aria-hidden="true"
    >
      <!-- A face sits high in its frame, so the crop is lifted to match. -->
      <img
        v-if="person.avatar"
        :src="person.avatar"
        alt=""
        loading="lazy"
        decoding="async"
        class="object-[50%_24%] sm:absolute sm:inset-0"
      >
      <MediaFallback v-else :label="firstName" class="sm:absolute sm:inset-0" />
    </div>

    <div class="flex flex-1 flex-col p-6 md:p-8">
      <p class="qh-meta">{{ person.role }}</p>

      <h3 class="qh-h3 mt-2 transition-colors group-hover:text-tone">{{ person.name }}</h3>

      <p class="mt-4 text-body text-pretty">{{ person.summary }}</p>

      <div v-if="person.focus?.length" class="mt-5 flex flex-wrap gap-1.5">
        <span v-for="item in person.focus ?? []" :key="item" class="qh-chip whitespace-normal">
          {{ item }}
        </span>
      </div>

      <p class="mt-auto inline-flex items-center gap-2 pt-7 font-semibold text-ink">
        Profile and CV
        <span aria-hidden="true" class="qh-arrow">&rarr;</span>
      </p>
    </div>
  </NuxtLink>
</template>
