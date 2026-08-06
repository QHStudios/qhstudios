<template>
  <div class="flex min-h-screen flex-col">
    <a
      href="#main"
      class="qh-mono sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[100] focus:bg-accent focus:px-4 focus:py-3 focus:text-accent-ink"
    >
      Skip to content
    </a>

    <AppHeader />

    <main id="main" class="flex-1">
      <slot />
    </main>

    <AppFooter />
  </div>
</template>
