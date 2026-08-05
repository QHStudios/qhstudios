<script setup lang="ts">
import type { PeopleCollectionItem } from '@nuxt/content'
import type { Accent } from '~/composables/useAccent'

const props = defineProps<{
  person: PeopleCollectionItem
  index?: number
}>()

const { resolve, cardClass } = useAccent()

const tint = computed(() =>
  cardClass(resolve(props.person.accent as Accent | undefined, props.index ?? 0)),
)

/** Initials for the avatar placeholder when no image is set. */
const initials = computed(() =>
  props.person.name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join(''),
)
</script>

<template>
  <NuxtLink :to="`/${person.slug}`" class="qh-card group gap-6" :class="tint">
    <div class="flex items-center gap-4">
      <NuxtImg
        v-if="person.avatar"
        :src="person.avatar"
        :alt="person.name"
        class="size-14 rounded-full object-cover"
        format="webp"
        sizes="56px"
      />
      <span
        v-else
        aria-hidden="true"
        class="grid size-14 shrink-0 place-items-center rounded-full bg-white/60 text-lg font-extrabold"
      >
        {{ initials }}
      </span>

      <div>
        <h3 class="text-xl font-extrabold tracking-[-0.02em]">{{ person.name }}</h3>
        <p class="qh-card-sub mt-0.5 font-semibold">{{ person.role }}</p>
      </div>
    </div>

    <p class="qh-card-sub leading-relaxed text-pretty">{{ person.summary }}</p>

    <div v-if="person.focus?.length" class="flex flex-wrap gap-2">
      <span v-for="item in person.focus ?? []" :key="item" class="qh-pill">{{ item }}</span>
    </div>

    <span class="inline-flex items-center gap-2 font-semibold">
      Profile and CV
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="qh-arrow"
        aria-hidden="true"
      >
        <path d="M5 12h13M12.5 5.5 19 12l-6.5 6.5" />
      </svg>
    </span>
  </NuxtLink>
</template>
