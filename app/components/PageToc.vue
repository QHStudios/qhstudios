<script setup lang="ts">
/**
 * "On this page", for the long write-ups.
 *
 * The list itself is plain anchors and works with no JavaScript. What the
 * script adds is the marker on the section currently being read, from one
 * IntersectionObserver over the headings.
 */
interface TocLink {
  id: string
  text: string
  depth: number
  children?: TocLink[]
}

const props = defineProps<{ links: TocLink[] }>()

const flat = computed(() =>
  props.links.flatMap((link) => [
    { id: link.id, text: link.text, sub: false },
    ...(link.children ?? []).map((child) => ({ id: child.id, text: child.text, sub: true })),
  ]),
)

const active = ref<string | null>(null)
let observer: IntersectionObserver | undefined

onMounted(() => {
  const visible = new Set<string>()

  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target.id)
        else visible.delete(entry.target.id)
      }
      // The first heading in document order that is inside the band wins. With
      // none inside it, the last one keeps the marker, so the marker never
      // disappears in the middle of a long section.
      const first = flat.value.find((item) => visible.has(item.id))
      if (first) active.value = first.id
    },
    // A band across the upper part of the viewport: a heading becomes current
    // as it nears the top, not the moment it appears at the bottom.
    { rootMargin: '-12% 0px -65% 0px' },
  )

  for (const item of flat.value) {
    const el = document.getElementById(item.id)
    if (el) observer.observe(el)
  }
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <!-- A contents list with one or two entries is a list of what is already
       on screen, so it only appears once there is something to navigate. -->
  <nav v-if="flat.length > 2" aria-label="On this page" class="qh-toc">
    <p class="qh-side-title">On this page</p>
    <ul class="mt-4">
      <li v-for="item in flat" :key="item.id">
        <a
          :href="`#${item.id}`"
          :class="item.sub && 'qh-toc-sub'"
          :aria-current="active === item.id ? 'true' : undefined"
        >
          {{ item.text }}
        </a>
      </li>
    </ul>
  </nav>
</template>
