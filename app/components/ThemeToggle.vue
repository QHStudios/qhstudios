<script setup lang="ts">
const colorMode = useColorMode();

/** Reflects the resolved theme, so "system" shows what the OS actually chose. */
const isDark = computed(() => colorMode.value === "dark");

function toggle() {
  // Opt into the transition only for the duration of the swap, so the theme
  // change animates but ordinary navigation never inherits a global transition.
  if (import.meta.client) {
    const root = document.documentElement;
    root.classList.add("qh-theme-transition");
    window.setTimeout(() => root.classList.remove("qh-theme-transition"), 220);
  }

  colorMode.preference = isDark.value ? "light" : "dark";
}
</script>

<template>
  <button
    type="button"
    class="group grid size-9 place-items-center overflow-hidden border border-line text-muted transition-[color,border-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-accent hover:text-text active:scale-95"
    :aria-label="`Switch to ${isDark ? 'light' : 'dark'} theme`"
    :title="`Switch to ${isDark ? 'light' : 'dark'} theme`"
    @click="toggle"
  >
    <ClientOnly>
      <!-- The two icons rotate past each other, so the swap reads as one
           object turning rather than two icons blinking. -->
      <Transition
        mode="out-in"
        enter-active-class="transition duration-200 ease-[cubic-bezier(0.34,1.42,0.64,1)]"
        enter-from-class="opacity-0 rotate-90 scale-50"
        leave-active-class="transition duration-150 ease-in"
        leave-to-class="opacity-0 -rotate-90 scale-50"
      >
        <svg
          v-if="isDark"
          key="sun"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4.25" />
          <path
            d="M12 2.5v2.2M12 19.3v2.2M4.22 4.22l1.56 1.56M18.22 18.22l1.56 1.56M2.5 12h2.2M19.3 12h2.2M4.22 19.78l1.56-1.56M18.22 5.78l1.56-1.56"
          />
        </svg>
        <svg
          v-else
          key="moon"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M20.5 14.4A8.6 8.6 0 1 1 9.6 3.5a6.9 6.9 0 0 0 10.9 10.9Z" />
        </svg>
      </Transition>

      <template #fallback>
        <span class="size-4" />
      </template>
    </ClientOnly>
  </button>
</template>
