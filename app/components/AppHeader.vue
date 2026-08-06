<script setup lang="ts">
const { nav, studio } = useAppConfig()
const route = useRoute()

const menuOpen = ref(false)
const scrolled = ref(false)

function onScroll() {
  scrolled.value = window.scrollY > 8
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})

onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener('scroll', onScroll)
})

watch(() => route.fullPath, () => (menuOpen.value = false))

watch(menuOpen, (open) => {
  if (import.meta.client) document.body.style.overflow = open ? 'hidden' : ''
})

onBeforeUnmount(() => {
  if (import.meta.client) document.body.style.overflow = ''
})

function isActive(to: string) {
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <header class="sticky top-0 z-50 print:hidden" data-print="hide">
    <!--
      Solid ground on scroll, not a frosted translucent bar. Glass over a dark
      stage is the reflex treatment and it costs a real blur pass on every
      scroll frame to achieve an effect nobody asked for. A hairline rule does
      the same job, which is to say where the chrome stops.
    -->
    <div
      class="border-b transition-colors duration-200 ease-stage"
      :class="scrolled ? 'border-line bg-ground' : 'border-transparent bg-transparent'"
    >
      <div class="qh-shell">
        <div class="flex h-16 items-center justify-between gap-6">
          <NuxtLink
            to="/"
            class="transition-opacity duration-150 hover:opacity-70"
            aria-label="QH Studios, home"
          >
            <QhWordmark />
          </NuxtLink>

          <div class="hidden items-center gap-8 md:flex">
            <nav class="flex items-center gap-7" aria-label="Primary">
              <NuxtLink
                v-for="item in nav"
                :key="item.to"
                :to="item.to"
                class="qh-nav-link"
                :aria-current="isActive(item.to) ? 'page' : undefined"
              >
                {{ item.label }}
              </NuxtLink>
            </nav>

            <!-- Ruled off, so it reads as a standing fact rather than a fourth
                 nav item sitting next to three real ones. The theme control is
                 on the same side of that rule: both are chrome about the page
                 rather than places you can go. -->
            <!-- The rule appears with the text it separates. Below lg the
                 location is hidden, and a border with only a button behind it
                 is a line drawn around nothing. -->
            <div class="flex items-center gap-5 lg:border-l lg:border-line lg:pl-8">
              <span class="qh-mono hidden lg:inline">
                {{ studio.location }} / {{ studio.founded }}
              </span>

              <ThemeToggle class="-mr-3" />
            </div>
          </div>

          <!--
            A labelled control rather than a hamburger glyph. The three-line
            icon is the single most copied component on the web; a word is
            shorter to parse, needs no aria-label to explain it, and matches the
            mono voice the rest of the chrome is set in.
          -->
          <div class="flex items-center gap-1 md:hidden">
            <ThemeToggle />

            <button
              type="button"
              class="qh-btn qh-btn-quiet -mr-3"
              :aria-expanded="menuOpen"
              aria-controls="mobile-nav"
              @click="menuOpen = !menuOpen"
            >
              {{ menuOpen ? 'Close' : 'Menu' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <Transition
      enter-active-class="transition-opacity duration-150 ease-stage"
      enter-from-class="opacity-0"
      leave-active-class="transition-opacity duration-100 ease-stage"
      leave-to-class="opacity-0"
    >
      <nav
        v-if="menuOpen"
        id="mobile-nav"
        class="border-b border-line bg-ground md:hidden"
        aria-label="Primary"
      >
        <div class="qh-shell py-2">
          <NuxtLink
            v-for="(item, i) in nav"
            :key="item.to"
            :to="item.to"
            class="flex items-baseline gap-4 border-b border-line py-4 last:border-0"
            :class="isActive(item.to) ? 'text-accent' : 'text-ink'"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            <span class="qh-mono" :class="isActive(item.to) ? 'text-accent' : ''">
              {{ String(i + 1).padStart(2, '0') }}
            </span>
            <span class="text-xl font-medium tracking-[-0.03em]">{{ item.label }}</span>
          </NuxtLink>
        </div>
      </nav>
    </Transition>
  </header>
</template>
