<script setup lang="ts">
const { nav } = useAppConfig()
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
    <div
      class="transition-[background-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
      :class="scrolled ? 'bg-canvas/85 shadow-soft backdrop-blur-md' : 'bg-transparent'"
    >
      <div class="qh-container">
        <div class="flex h-18 items-center justify-between gap-6">
          <NuxtLink
            to="/"
            class="transition-opacity duration-150 hover:opacity-70"
            aria-label="QH Studios, home"
          >
            <QhWordmark />
          </NuxtLink>

          <nav class="hidden items-center gap-1 md:flex" aria-label="Primary">
            <NuxtLink
              v-for="item in nav"
              :key="item.to"
              :to="item.to"
              class="qh-nav-link"
              :class="isActive(item.to) ? 'text-ink' : 'text-muted hover:text-ink'"
              :aria-current="isActive(item.to) ? 'page' : undefined"
            >
              {{ item.label }}
            </NuxtLink>
          </nav>

          <button
            type="button"
            class="grid size-10 place-items-center rounded-full bg-card text-muted shadow-soft transition-transform duration-150 hover:text-ink active:scale-95 md:hidden"
            :aria-expanded="menuOpen"
            aria-controls="mobile-nav"
            :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
            @click="menuOpen = !menuOpen"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path v-if="menuOpen" d="M5 5l14 14M19 5L5 19" />
              <path v-else d="M3 7h18M3 17h18" />
            </svg>
          </button>
        </div>
      </div>
    </div>

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <nav v-if="menuOpen" id="mobile-nav" class="qh-container md:hidden" aria-label="Primary">
        <div class="qh-card gap-1 p-3 shadow-card">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="flex items-center justify-between rounded-xl px-4 py-3.5 text-lg font-semibold transition-colors"
            :class="isActive(item.to) ? 'bg-accent-soft text-accent' : 'text-muted hover:bg-sunken'"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            {{ item.label }}
            <span aria-hidden="true" class="text-base">&rarr;</span>
          </NuxtLink>
        </div>
      </nav>
    </Transition>
  </header>
</template>
