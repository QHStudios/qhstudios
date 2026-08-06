import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

/**
 * People are one markdown file each, and the filename is the slug. Each founder
 * page lives at the root (/magnus), so enumerate the slugs at build time and
 * hand them to the prerenderer explicitly.
 */
function personSlugs(): string[] {
  try {
    return readdirSync(fileURLToPath(new URL('./content/people', import.meta.url)))
      .filter((file) => file.endsWith('.md'))
      .map((file) => file.replace(/\.md$/, ''))
  } catch {
    return []
  }
}

export default defineNuxtConfig({
  compatibilityDate: '2025-11-01',
  devtools: { enabled: true },

  modules: [
    '@nuxt/content',
    '@nuxt/fonts',
    '@nuxt/image',
    '@nuxtjs/robots',
    '@nuxtjs/sitemap',
    'nuxt-og-image',
  ],

  // Social cards, rendered to PNG at build time from app/components/OgImage/.
  // Each page picks its template with defineOgImageComponent('Studio', …).
  // Fonts come from @nuxt/fonts; the module resolves them itself.
  ogImage: {
    defaults: { width: 1200, height: 630 },
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()],
  },

  // Canonical URLs, sitemap host, OG tags.
  site: {
    url: 'https://qhstudios.dk',
    name: 'QH Studios',
    description:
      'QH Studios is a software and research studio founded by Magnus Quist and Rasmus Helleberg Eriksen.',
    defaultLocale: 'en',
  },

  fonts: {
    // Self-hosted at build time, so no runtime request to Google.
    families: [
      // Display and body. An industrial grotesque rather than another neutral
      // UI sans: it holds up at the display sizes the hero and log rows use,
      // where a face like Inter or Plus Jakarta Sans just gets bigger.
      { name: 'Archivo', provider: 'google', weights: [400, 500, 600, 700] },
      // Not a code font here. Mono carries every label, index, year, status
      // and tag on the site, so it is loaded as a primary face — and it is
      // chosen on the same terms as a body face would be, for how it reads at
      // 13px, not for how it looks in a code block.
      //
      // This was IBM Plex Mono. Plex is a fine typeface and the wrong one for
      // this job: it has a small x-height and narrow, closed letterforms, so
      // at label size its lowercase is tiny relative to its caps and its
      // apertures shut. JetBrains Mono was drawn for reading rather than for
      // scanning code — its x-height is among the tallest of any monospace,
      // and the extra height is exactly what small text has none of.
      //
      // 600 is not optional: labels are set in it, and without the real
      // SemiBold the browser synthesises one by smearing the 500, which is
      // exactly the mushy look the weight was raised to fix.
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500, 600] },
    ],
  },

  content: {
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
        highlight: {
          // A pair, since the site has both polarities now. Shiki inlines the
          // default and emits the other as a `--shiki-light` custom property
          // per token; `.qh-prose .shiki` in main.css is what swaps them.
          //
          // Dimmed and the low-contrast light theme rather than the full
          // github pair: code sits inside prose here, and saturated syntax
          // colours would out-shout the one signal colour.
          theme: {
            default: 'github-dark-dimmed',
            light: 'github-light',
          },
          langs: ['ts', 'js', 'vue', 'bash', 'json', 'python', 'rust', 'go', 'sql', 'bibtex'],
        },
      },
    },
  },

  nitro: {
    /**
     * Pinned deliberately. Nitro auto-detects the host from the environment,
     * and Cloudflare's builder sets WORKERS_CI, which flips the preset to
     * `cloudflare-module`. That preset rewrites wrangler.jsonc to add
     * `"main": "index.mjs"`, a server entry point that a prerendered site
     * never produces, so the deploy fails looking for it.
     *
     * This site is fully static. Say so, and let nothing infer otherwise.
     */
    preset: 'static',

    prerender: {
      crawlLinks: true,
      routes: ['/', '/sitemap.xml', ...personSlugs().map((slug) => `/${slug}`)],
      failOnError: false,
    },
  },

  routeRules: {
    // Long-lived immutable assets; HTML revalidates.
    '/_nuxt/**': { headers: { 'cache-control': 'public,max-age=31536000,immutable' } },
  },

  app: {
    pageTransition: { name: 'page', mode: 'out-in' },

    head: {
      htmlAttrs: { lang: 'en' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],

      /**
       * One inline script, and it may only ever do this.
       *
       * The previous inline bootstrap was removed for good reason: it marked
       * the document as scripted so a scroll-reveal could hide content, and it
       * needed a 2.5s failsafe timer for the case where the bundle never
       * arrived and the page would otherwise have stayed blank forever. This
       * one is the opposite shape. It reads the two stored overrides — the theme
       * polarity and the accent palette — and puts them back on <html> before
       * the first paint, so a reader who asked for either does not get a flash
       * of the default first.
       *
       * If it never runs, `prefers-color-scheme` picks the theme, the base
       * `:root` block supplies the vermilion accent, and the site is entirely
       * correct — just not overridden. It cannot strand content, because
       * nothing waits on it.
       *
       * Both values are checked against a literal whitelist rather than written
       * straight through. Neither has any business being an arbitrary string on
       * an attribute that stylesheets select on, and localStorage is writable by
       * anything that has already got a foothold on the origin.
       *
       * Kept as one line of ES5 in a try/catch on purpose: it runs render-
       * blocking, ahead of everything, and localStorage throws outright in some
       * privacy modes.
       */
      script: [
        {
          innerHTML:
            "try{var d=document.documentElement,t=localStorage.getItem('qh-theme'),a=localStorage.getItem('qh-accent');if(t==='light'||t==='dark'){d.dataset.theme=t}if(/^(vermilion|rose|violet|azure|emerald)$/.test(a)){d.dataset.accent=a}}catch(e){}",
          tagPosition: 'head',
        },
      ],

      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        // Paired, so the browser chrome matches whichever theme is showing.
        // Kept in step with --qh-ground in app/assets/css/main.css.
        { name: 'theme-color', content: '#1c1b19', media: '(prefers-color-scheme: dark)' },
        { name: 'theme-color', content: '#faf9f7', media: '(prefers-color-scheme: light)' },
      ],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  future: { compatibilityVersion: 4 },
})
