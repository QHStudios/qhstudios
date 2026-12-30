<script setup lang="ts">
import { encode } from 'uqr'

/**
 * A QR code, drawn as one SVG path.
 *
 * Always black on white, whatever the theme: a phone camera reads contrast,
 * not brand colours, and an inverted code fails on a fair share of them. The
 * quiet zone (the white margin) is part of the code and is included.
 */
const props = defineProps<{
  value: string
  label?: string
}>()

const qr = computed(() => {
  const { data, size } = encode(props.value, { ecc: 'M', border: 3 })

  // One rectangle per horizontal run of dark modules, not one per module.
  let path = ''
  for (let y = 0; y < size; y++) {
    const row = data[y] ?? []
    let x = 0
    while (x < size) {
      if (!row[x]) {
        x++
        continue
      }
      const start = x
      while (x < size && row[x]) x++
      path += `M${start} ${y}h${x - start}v1h-${x - start}z`
    }
  }

  return { size, path }
})
</script>

<template>
  <svg
    :viewBox="`0 0 ${qr.size} ${qr.size}`"
    role="img"
    :aria-label="label ?? 'QR code'"
    shape-rendering="crispEdges"
    class="block h-full w-full"
  >
    <rect :width="qr.size" :height="qr.size" fill="#fff" />
    <path :d="qr.path" fill="#000" />
  </svg>
</template>
