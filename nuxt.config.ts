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
  // Each page picks its template with defineOgImage('Studio', …).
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
      // Display. A grotesque with some character in its joins, used only for
      // headlines and figures, where that character is legible.
      { name: 'Bricolage Grotesque', provider: 'google', weights: [500, 600, 700, 800] },
      // Body and interface. Chosen for how it reads at 17px in a long column.
      { name: 'Geist', provider: 'google', weights: [400, 500, 600, 700] },
      // Small technical metadata only: years, versions, code.
      { name: 'Geist Mono', provider: 'google', weights: [400, 500] },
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
       * One inline script, and it may only ever do this: read the stored theme
       * override and put it back on <html> before the first paint, so a reader
       * who chose a theme does not get a flash of the other one.
       *
       * If it never runs, `prefers-color-scheme` picks the theme and the site
       * is entirely correct, just not overridden. Nothing waits on it.
       *
       * The value is checked against a literal whitelist rather than written
       * straight through, and the whole thing is one line of ES5 in a
       * try/catch because localStorage throws outright in some privacy modes.
       */
      script: [
        {
          innerHTML:
            "try{var d=document.documentElement,t=localStorage.getItem('qh-theme');if(t==='light'||t==='dark'){d.dataset.theme=t}}catch(e){}",
          tagPosition: 'head',
        },
      ],

      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        // Paired, so the browser chrome matches whichever theme is showing.
        // Kept in step with --qh-bg in app/assets/css/main.css.
        { name: 'theme-color', content: '#0c0d10', media: '(prefers-color-scheme: dark)' },
        { name: 'theme-color', content: '#f5f5f2', media: '(prefers-color-scheme: light)' },
      ],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  future: { compatibilityVersion: 4 },
})
