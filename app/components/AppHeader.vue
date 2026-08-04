<script setup lang="ts">
const { nav } = useAppConfig()
const route = useRoute()

const menuOpen = ref(false)

// Close the sheet on navigation rather than watching for outside clicks.
watch(() => route.fullPath, () => (menuOpen.value = false))

// Lock scroll while the mobile sheet is open.
watch(menuOpen, (open) => {
  if (import.meta.client) document.body.style.overflow = open ? 'hidden' : ''
})

onBeforeUnmount(() => {
  if (import.meta.client) document.body.style.overflow = ''
})

/** A section is current when the route sits anywhere beneath it. */
function isActive(to: string) {
  return route.path === to || route.path.startsWith(`${to}/`)
}
</script>

<template>
  <header
    class="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md print:hidden"
    data-print="hide"
  >
    <div class="qh-container">
      <div class="flex h-16 items-center justify-between gap-6">
        <NuxtLink to="/" class="transition-opacity hover:opacity-70" aria-label="QH Studios — home">
          <QhWordmark />
        </NuxtLink>

        <!-- Desktop -->
        <nav class="hidden items-center gap-8 md:flex" aria-label="Primary">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="qh-link font-mono text-[0.75rem] tracking-[0.08em] uppercase transition-colors"
            :class="isActive(item.to) ? 'text-text' : 'text-muted hover:text-text'"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            {{ item.label }}
          </NuxtLink>
        </nav>

        <div class="flex items-center gap-2">
          <ThemeToggle />

          <button
            type="button"
            class="grid size-9 place-items-center border border-line text-muted transition-colors hover:border-accent hover:text-text md:hidden"
            :aria-expanded="menuOpen"
            aria-controls="mobile-nav"
            :aria-label="menuOpen ? 'Close menu' : 'Open menu'"
            @click="menuOpen = !menuOpen"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              stroke-linecap="square"
              aria-hidden="true"
            >
              <template v-if="menuOpen">
                <path d="M5 5l14 14M19 5L5 19" />
              </template>
              <template v-else>
                <path d="M3 7h18M3 17h18" />
              </template>
            </svg>
          </button>
        </div>
      </div>
    </div>

    <!-- Mobile sheet -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      leave-active-class="transition duration-150 ease-in"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <nav
        v-if="menuOpen"
        id="mobile-nav"
        class="border-t border-line bg-bg md:hidden"
        aria-label="Primary"
      >
        <div class="qh-container py-2">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="flex items-baseline justify-between border-b border-line py-4 last:border-b-0"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            <span
              class="text-lg tracking-tight"
              :class="isActive(item.to) ? 'text-text' : 'text-muted'"
            >
              {{ item.label }}
            </span>
            <span class="qh-label" :class="isActive(item.to) && 'text-accent'">
              {{ isActive(item.to) ? '●' : '→' }}
            </span>
          </NuxtLink>
        </div>
      </nav>
    </Transition>
  </header>
</template>
