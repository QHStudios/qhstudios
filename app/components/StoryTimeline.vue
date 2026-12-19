<script setup lang="ts">
/**
 * The story so far, as a timeline. The entries live in `app.config.ts` under
 * `studio.story`, oldest first, so the thread between the projects is edited
 * in one place and shown on both the home page and /about.
 */
const { studio } = useAppConfig()
</script>

<template>
  <ol class="qh-timeline">
    <li
      v-for="item in studio.story"
      :key="`${item.when}-${item.title}`"
      class="qh-timeline-item qh-reveal"
      :class="item.track === 'games' ? 'qh-track-games' : 'qh-track-software'"
    >
      <p class="qh-timeline-when">{{ item.when }}</p>

      <div class="max-w-2xl">
        <h3 class="qh-h3">
          <NuxtLink v-if="item.to" :to="item.to" class="group transition-colors hover:text-tone">
            {{ item.title }}
            <span aria-hidden="true" class="qh-arrow ml-1 text-tone">&rarr;</span>
          </NuxtLink>
          <template v-else>{{ item.title }}</template>
        </h3>
        <p class="mt-2.5 text-body text-pretty">{{ item.body }}</p>
      </div>
    </li>
  </ol>
</template>
