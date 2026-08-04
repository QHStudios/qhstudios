<script setup lang="ts">
const props = defineProps<{
  tags: string[]
  /** Null means "All". */
  modelValue: string | null
  allLabel?: string
}>()

defineEmits<{ 'update:modelValue': [value: string | null] }>()

const label = computed(() => props.allLabel ?? 'All')
</script>

<template>
  <div
    class="-mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    role="group"
    aria-label="Filter"
  >
    <button
      type="button"
      class="qh-tag snap-start transition-colors"
      :class="
        modelValue === null
          ? 'border-accent bg-accent-tint text-text'
          : 'hover:border-line-strong hover:text-text'
      "
      :aria-pressed="modelValue === null"
      @click="$emit('update:modelValue', null)"
    >
      {{ label }}
    </button>

    <button
      v-for="tag in tags"
      :key="tag"
      type="button"
      class="qh-tag snap-start transition-colors"
      :class="
        modelValue === tag
          ? 'border-accent bg-accent-tint text-text'
          : 'hover:border-line-strong hover:text-text'
      "
      :aria-pressed="modelValue === tag"
      @click="$emit('update:modelValue', modelValue === tag ? null : tag)"
    >
      {{ tag }}
    </button>
  </div>
</template>
