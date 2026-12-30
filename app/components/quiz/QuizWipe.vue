<script setup lang="ts">
/**
 * The cut between two screens: three leaning slabs of colour that cross the
 * screen in half a second, like the stinger between two shots of a
 * broadcast. Purely for show. The screens themselves change with the
 * `nq-page` transition; this passes over the join.
 *
 * It plays whenever `on` changes, and not when the page first appears.
 */
const props = defineProps<{ on: string }>()

const plays = ref(0)

watch(
  () => props.on,
  () => plays.value++,
)
</script>

<template>
  <div v-if="plays" :key="plays" class="nq-wipe" aria-hidden="true"><i /><i /><i /></div>
</template>
