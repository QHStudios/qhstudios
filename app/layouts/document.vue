<template>
  <!-- Chrome-light layout for pages that are also print targets (CVs). -->
  <div class="flex min-h-screen flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[60] focus:border focus:border-accent focus:bg-bg focus:px-4 focus:py-2 focus:font-mono focus:text-xs"
    >
      Skip to content
    </a>

    <AppHeader />

    <main id="main" class="flex-1">
      <slot />
    </main>

    <footer class="mt-20 border-t border-line print:hidden" data-print="hide">
      <div class="qh-container flex flex-wrap items-center justify-between gap-4 py-8">
        <NuxtLink to="/" class="transition-opacity hover:opacity-70">
          <QhWordmark variant="compact" />
        </NuxtLink>
        <p class="qh-label">© {{ new Date().getFullYear() }} QH Studios</p>
      </div>
    </footer>
  </div>
</template>
