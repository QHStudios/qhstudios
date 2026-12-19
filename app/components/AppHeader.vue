<script setup lang="ts">
const { nav } = useAppConfig()
const route = useRoute()

const menuOpen = ref(false)

watch(() => route.fullPath, () => (menuOpen.value = false))

function isActive(to: string) {
  return route.path === to || route.path.startsWith(`${to}/`)
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') menuOpen.value = false
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  if (import.meta.client) window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <header class="qh-header print:hidden" data-print="hide">
    <div class="qh-shell">
      <div class="qh-nav">
        <NuxtLink to="/" aria-label="QH Studios, home">
          <QhWordmark />
        </NuxtLink>

        <div class="hidden items-center gap-1 md:flex">
          <nav class="flex items-center gap-1" aria-label="Primary">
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

          <span aria-hidden="true" class="mx-2 h-5 w-px bg-line" />

          <ThemeToggle />
        </div>

        <div class="flex items-center gap-1 md:hidden">
          <ThemeToggle />

          <!-- A word rather than a hamburger glyph: shorter to parse, and it
               says what pressing it does in both states. -->
          <button
            type="button"
            class="qh-btn qh-btn-quiet px-4"
            :aria-expanded="menuOpen"
            aria-controls="mobile-nav"
            @click="menuOpen = !menuOpen"
          >
            {{ menuOpen ? 'Close' : 'Menu' }}
          </button>
        </div>
      </div>

      <Transition
        enter-active-class="transition duration-200 ease-stage"
        enter-from-class="-translate-y-2 opacity-0"
        leave-active-class="transition duration-100 ease-stage"
        leave-to-class="-translate-y-2 opacity-0"
      >
        <nav v-if="menuOpen" id="mobile-nav" class="qh-menu md:hidden" aria-label="Primary">
          <NuxtLink
            v-for="item in nav"
            :key="item.to"
            :to="item.to"
            class="qh-menu-link group"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            {{ item.label }}
            <span aria-hidden="true" class="qh-arrow text-soft">&rarr;</span>
          </NuxtLink>
        </nav>
      </Transition>
    </div>
  </header>
</template>
