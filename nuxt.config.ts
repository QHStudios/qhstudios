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
      { name: 'Plus Jakarta Sans', provider: 'google', weights: [400, 500, 600, 700, 800] },
      // Mono is confined to code blocks and BibTeX.
      { name: 'JetBrains Mono', provider: 'google', weights: [400, 500] },
    ],
  },

  content: {
    build: {
      markdown: {
        toc: { depth: 3, searchDepth: 3 },
        highlight: {
          // Light only now, so a single theme rather than a light/dark pair.
          theme: 'github-light',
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
      script: [
        {
          // Marks the document as scripted BEFORE first paint. Scroll-reveal
          // hides content, and that hidden state is scoped to `.js`. Without
          // this class the site stays fully visible for crawlers and anyone
          // with JS disabled. Inline and synchronous on purpose.
          //
          // The timer is a failsafe for the nastier case: JS *enabled* but the
          // app bundle never arrives. Then `.js` would have hidden content with
          // nothing left to reveal it. The reveal plugin sets data-reveal-ready
          // when it installs; if that never happens, drop `.js` and show
          // everything.
          innerHTML:
            "document.documentElement.classList.add('js');" +
            'setTimeout(function(){var d=document.documentElement;' +
            "if(!d.hasAttribute('data-reveal-ready'))d.classList.remove('js')},2500)",
          tagPosition: 'head',
        },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#f7f6f3' },
      ],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },

  future: { compatibilityVersion: 4 },
})
