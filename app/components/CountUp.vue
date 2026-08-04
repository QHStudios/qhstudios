<script setup lang="ts">
/**
 * Counts from zero to `value` the first time it scrolls into view.
 *
 * Renders the final value as its initial text so the prerendered HTML is
 * already correct — if JS never runs, the number is simply there.
 */
const props = withDefaults(
  defineProps<{
    value: number
    /** Zero-pads the output, e.g. 4 → "04". */
    pad?: number
    durationMs?: number
  }>(),
  { pad: 2, durationMs: 900 },
)

const el = ref<HTMLElement>()
const current = ref(props.value)

let observer: IntersectionObserver | undefined
let frame: number | undefined

const formatted = computed(() => String(current.value).padStart(props.pad, '0'))

/** easeOutQuint — fast start, long settle. Matches --qh-ease. */
const ease = (t: number) => 1 - (1 - t) ** 5

function run() {
  const start = performance.now()
  const from = 0
  const to = props.value

  const tick = (now: number) => {
    const t = Math.min((now - start) / props.durationMs, 1)
    current.value = Math.round(from + (to - from) * ease(t))
    if (t < 1) frame = requestAnimationFrame(tick)
  }

  frame = requestAnimationFrame(tick)
}

onMounted(() => {
  const reduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (reduced || typeof IntersectionObserver === 'undefined') return

  current.value = 0
  observer = new IntersectionObserver(
    (entries) => {
      if (!entries[0]?.isIntersecting) return
      observer?.disconnect()
      run()
    },
    { threshold: 0.4 },
  )

  if (el.value) observer.observe(el.value)
})

onBeforeUnmount(() => {
  observer?.disconnect()
  if (frame !== undefined) cancelAnimationFrame(frame)
})

// Keep in sync if the source value changes after mount.
watch(
  () => props.value,
  (next) => {
    current.value = next
  },
)
</script>

<template>
  <span ref="el" class="tabular-nums">{{ formatted }}</span>
</template>
