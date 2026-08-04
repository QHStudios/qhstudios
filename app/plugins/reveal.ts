/**
 * `v-reveal` — fade/rise an element in when it first scrolls into view.
 *
 * Registered universally rather than in a .client plugin: during prerendering
 * Vue still has to *resolve* the directive or it logs "Failed to resolve
 * directive: reveal" for every usage. The hooks that touch browser APIs
 * (`mounted`, `unmounted`) never run on the server, so nothing needs guarding
 * beyond that.
 *
 * Usage:
 *   v-reveal                      plain rise
 *   v-reveal="2"                  staggered — 2nd in its group
 *   v-reveal="'fade'"             variant, no translate
 *   v-reveal="{ index: 3, variant: 'scale' }"
 */

interface RevealOptions {
  index?: number
  variant?: '' | 'fade' | 'scale'
}

/** Stagger step, and the ceiling past which a long list stops adding delay. */
const STEP_MS = 65
const MAX_DELAY_MS = 420

function parse(value: unknown): Required<RevealOptions> {
  if (typeof value === 'number') return { index: value, variant: '' }
  if (typeof value === 'string') return { index: 0, variant: value as RevealOptions['variant'] ?? '' }
  if (value && typeof value === 'object') {
    const v = value as RevealOptions
    return { index: v.index ?? 0, variant: v.variant ?? '' }
  }
  return { index: 0, variant: '' }
}

export default defineNuxtPlugin((nuxtApp) => {
  // Tells the inline failsafe in <head> that the app made it. Without this
  // flag it assumes the bundle died and unhides everything after 2.5s.
  if (import.meta.client) {
    document.documentElement.setAttribute('data-reveal-ready', '')
  }

  let observer: IntersectionObserver | undefined

  function getObserver() {
    if (observer) return observer

    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const el = entry.target as HTMLElement
          el.classList.add('is-revealed')
          // Drop the compositor hint once the animation has actually finished.
          el.addEventListener('transitionend', () => el.classList.add('reveal-done'), {
            once: true,
          })
          observer!.unobserve(el)
        }
      },
      {
        // Trigger a little before the element is fully on screen, so the motion
        // reads as "already arriving" rather than "starting late".
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.05,
      },
    )

    return observer
  }

  nuxtApp.vueApp.directive('reveal', {
    /**
     * Emit `data-reveal` during prerendering as well as on mount.
     *
     * Without this the attribute only appears once the client hydrates, so an
     * element above the fold paints visible, snaps to opacity 0 when `mounted`
     * runs, then fades back in — a flash on every first load. Shipping the
     * attribute in the HTML means it starts hidden and only ever fades in.
     *
     * Safe for no-JS: the hidden state is `.js [data-reveal]`, and `.js` is
     * only ever added by the inline script. No script, no hiding.
     */
    getSSRProps(binding) {
      return { 'data-reveal': parse(binding.value).variant }
    },

    mounted(el: HTMLElement, binding) {
      const { index, variant } = parse(binding.value)

      el.dataset.reveal = variant
      if (index > 0) {
        el.style.setProperty('--reveal-delay', `${Math.min(index * STEP_MS, MAX_DELAY_MS)}ms`)
      }

      // Anyone who has asked for less motion gets the finished state directly.
      const reduced =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      if (reduced || typeof IntersectionObserver === 'undefined') {
        el.classList.add('is-revealed', 'reveal-done')
        return
      }

      getObserver().observe(el)
    },

    unmounted(el: HTMLElement) {
      observer?.unobserve(el)
    },
  })
})
