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
    class="inline-flex items-center gap-1.5 font-mono text-[0.6875rem] tracking-[0.06em] uppercase transition-colors"
    :class="copied ? 'text-accent' : 'text-muted hover:text-text'"
    @click="copy"
  >
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="square"
      aria-hidden="true"
    >
      <path v-if="copied" d="M4 12.5 9.5 18 20 6.5" />
      <template v-else>
        <rect x="9" y="9" width="11" height="11" />
        <path d="M15 5H5v10" />
      </template>
    </svg>
    {{ copied ? copiedLabel : label }}
  </button>
</template>
