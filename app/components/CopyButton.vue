<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    value: string
    label?: string
    copiedLabel?: string
  }>(),
  { label: 'Copy', copiedLabel: 'Copied' },
)

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
  try {
    await navigator.clipboard.writeText(props.value)
  } catch {
    // Clipboard API needs a secure context; fall back to a hidden textarea.
    const el = document.createElement('textarea')
    el.value = props.value
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  }

  copied.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 1800)
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <button
    type="button"
    class="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors"
    :class="copied ? 'bg-tone-soft text-tone' : 'bg-sunk text-body hover:text-ink'"
    @click="copy"
  >
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path v-if="copied" d="M4 12.5 9.5 18 20 6.5" />
      <template v-else>
        <rect x="9" y="9" width="11" height="11" rx="2" />
        <path d="M15 5H7a2 2 0 0 0-2 2v8" />
      </template>
    </svg>
    <span aria-live="polite">{{ copied ? copiedLabel : label }}</span>
  </button>
</template>
