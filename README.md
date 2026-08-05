# qhstudios.dk

Site for QH Studios: Magnus Quist and Rasmus Helleberg Eriksen.

Nuxt 4 (Vue 3 + Vite + TypeScript), Tailwind CSS v4, `@nuxt/content` for
markdown, statically generated and deployed to Cloudflare.

> The two projects, the thesis and the education entries are real. Studio copy,
> employment history and social links are still placeholder and are marked with
> `PLACEHOLDER` comments. Run `grep -rn PLACEHOLDER content/` to list them.

---

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script                 | What it does                                        |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Dev server with HMR                                  |
| `npm run generate`     | Static build to `.output/public` (this is the deploy)|
| `npm run preview`      | Serve the built output locally                       |
| `npm run typecheck`    | `vue-tsc` over the whole project                     |
| `npm run deploy`       | Build, then `wrangler deploy` from your machine      |
| `npm run deploy:check` | Validate the Cloudflare config without deploying     |

## Deploying to Cloudflare

The site is fully prerendered, so it deploys as **static assets with no Worker
code**. No SSR runtime, nothing billed per request.

[`wrangler.jsonc`](wrangler.jsonc) declares that. It has no `main` entry point
on purpose.

| Setting        | Value                                  |
| -------------- | -------------------------------------- |
| Build command  | `npm run generate`                     |
| Deploy command | `npx wrangler deploy`                  |
| Node version   | `20` or newer (`NODE_VERSION` env var) |

Leave the output directory blank; `wrangler.jsonc` points at `.output/public`.

> **`name` in `wrangler.jsonc` must match the Cloudflare project connected to
> this repo.** It is currently `qhstudios`. If the project is named anything
> else, the deploy silently creates a second Worker and the domain keeps serving
> the old one.

### Do not remove `nitro.preset: 'static'`

Nitro auto-detects its host from the environment. Cloudflare's builder sets
`WORKERS_CI`, which flips the preset to `cloudflare-module`. That preset
rewrites `wrangler.jsonc` into `.output/server/wrangler.json` and adds
`"main": "index.mjs"`. A prerendered site never produces that file, so the
deploy fails with:

```
Using redirected Wrangler configuration.
[ERROR] The entry-point file at "index.mjs" was not found.
```

Pinning the preset in [`nuxt.config.ts`](nuxt.config.ts) stops the inference.
Reproduce a Cloudflare build locally with:

```bash
WORKERS_CI=1 npm run generate
# Should print "Nitro preset: static" and create no .output/server/
```

`npm run generate` also runs a `pregenerate` step that clears any stale
`.wrangler/deploy/config.json`, which a cached CI workspace can otherwise carry
between builds.

---

## Routes

| Route                  | Source                                       |
| ---------------------- | -------------------------------------------- |
| `/`                    | `app/pages/index.vue`                        |
| `/work`                | projects grid plus a publications section    |
| `/work/:slug`          | `content/projects/*.md`                      |
| `/papers/:slug`        | `content/papers/*.md` (no index page)        |
| `/:person`             | `content/people/*.md`, bio plus CV           |
| `/about`, `/contact`   | `content/pages/*.md`                         |

Founder pages sit at the site root (`/magnus`). Static routes like `/about` and
`/work` win over the `[person].vue` dynamic segment, so there is no conflict.

Papers have no index of their own. They are listed on `/work` and keep
individual pages so citation URLs and Google Scholar `citation_*` meta tags stay
stable.

## Project layout

```
app/
  assets/css/main.css      Design tokens, base, prose, motion, print
  components/              Shared UI (auto-imported)
    OgImage/               Social card template, rendered to PNG at build
  composables/             useFormat (dates), usePaper (status labels)
  layouts/default.vue
  pages/                   File-based routing
  plugins/reveal.ts        The v-reveal scroll directive
  app.config.ts            Studio name, nav, email, socials. Edit this first
content/                   All site copy, as markdown. See CONTENT.md
content.config.ts          Typed schemas for every collection
nuxt.config.ts             Modules, site metadata, prerender config
```

---

## Design system

**Light only.** The site previously shipped two palettes and a toggle; it now
commits to one paper-like ground. Tokens live in `:root` in
[`app/assets/css/main.css`](app/assets/css/main.css) and reach Tailwind through
`@theme inline`.

The palette is deliberately narrow: **one hue and a set of neutrals.** Everything
that carries colour carries the same blue. The rule of thumb when reaching for a
new one is that it should look plausible printed on uncoated paper in a journal,
and that you should not need it, because the answer is almost always the accent
or a neutral.

Contrast ratios are measured against the surface each token actually sits on.

| Token    | Value     | On canvas | Used for                      |
| -------- | --------- | --------- | ----------------------------- |
| `canvas` | `#f7f6f3` |           | Page ground, paper off-white  |
| `card`   | `#ffffff` |           | Cards, lifting off canvas     |
| `sunken` | `#edebe5` |           | Code blocks, pills            |
| `ink`    | `#15181c` | 16.5:1    | Primary text                  |
| `muted`  | `#454b53` | 8.2:1     | Body copy                     |
| `faint`  | `#5d646c` | 5.5:1     | Metadata labels               |
| `accent` | `#14509a` | 7.4:1     | Links, primary buttons        |

The accent is dark enough to behave like a **second ink**, which is what keeps a
primary button reading as a considered instruction rather than a call to action.
The dial to reach for is **saturation, not brightness**: an earlier pass used a
greyer navy at 10:1 and the whole page went lifeless, while lightening it toward
a standard UI blue would make the site look like it is selling something.

### The tinted card

There is exactly one tinted surface, `.qh-card-tint`, and it is the accent's own:
`#e6ecf5` with `#14509a` ink, at 6.7:1.

| Token             | Value     |
| ----------------- | --------- |
| `--qh-tint-surface` | `#e6ecf5` |
| `--qh-tint-ink`     | `#14509a` |

There used to be four rotating earth pigments, assigned to cards by position
through a `useAccent` composable and an `accent` frontmatter field. Both are
gone. Colour that tracks a card's index in a list marks nothing, and one of the
four was warm enough to read as a warning label wherever it landed.

**Use the tint to mark one card as the point of a page**, never to decorate a
grid of them. A grid of project cards is white; the contact call to action is
tinted.

Inside a tinted card, use `.qh-card-sub` for secondary text. It reduces the
card's own ink rather than switching to grey, which keeps the text on-hue.

> **If you change a colour, re-check the ratio.** An earlier palette had the
> small metadata labels at 2.78:1, which is what made them hard to read.

### Shape and shadow

Radius is `0.875rem` for most things, `1.25rem` for cards, and full pills for
buttons and tags. Shadows carry **no hue at all**: a tinted shadow reads as a
glow, and a glow reads as a product launch. Depth here should only ever look
like paper resting on paper.

### Typography

One typeface, **Plus Jakarta Sans**, self-hosted at build time by `@nuxt/fonts`.
JetBrains Mono survives only inside code blocks and BibTeX, where character
disambiguation earns it. There are no letterspaced uppercase mono labels; that
styling was the main source of the old design's stiffness.

Classes worth knowing, all in `main.css`:

- `.qh-container` page gutter
- `.qh-card` plus `.qh-card-tint`
- `.qh-card-sub` secondary text inside a tinted card
- `.qh-pill`, `.qh-pill-accent`, `.qh-pill-status` (outlined, for caveats)
- `.qh-btn`, `.qh-btn-primary`, `.qh-btn-quiet`
- `.qh-link` underline that draws in
- `.qh-prose` long-form markdown body

### House style

**No em-dashes anywhere on the site.** Use commas, colons or full stops. This
includes UI strings, not just content: CV date ranges render as `2023 - 2025`
and page titles join with a middle dot.

## Motion

One easing curve (`--qh-ease`) and three durations. Scroll reveal is the
`v-reveal` directive ([`app/plugins/reveal.ts`](app/plugins/reveal.ts)) over a
single shared `IntersectionObserver`:

```vue
<p v-reveal>…</p>
<ProjectCard v-for="(p, i) in list" v-reveal="i" />   <!-- staggered 65ms -->
<div v-reveal="{ index: 2, variant: 'scale' }">…</div>
```

Also present: page transitions, a header that gains a blur and shadow on scroll,
and cards that lift on hover.

### The logo is text

`QhWordmark` is the whole identity: the name set in the body typeface, with an
accent full stop. There was a QH monogram beside it; it was retired because it
competed with the "QH" it sat next to, and because a two-person studio reads as
more credible with a name set well than with a mark it has not earned. The
favicon is the same letterforms on a filled tile, since a tab icon has to survive
light and dark browser chrome.

### Three ways reveal can hide content permanently

All three are handled. Know about them before editing the motion layer:

1. **No JavaScript.** The hidden state is scoped to `.js [data-reveal]`, and
   `.js` is added only by an inline script in `<head>`. No script means nothing
   is hidden, so crawlers get the full document.
2. **`prefers-reduced-motion`.** The override resets elements to **visible**.
   Merely disabling the transition would strand them at `opacity: 0`.
3. **Printing.** A CV printed before its lower half was scrolled into view would
   come out blank. The print stylesheet forces every `[data-reveal]` visible.

There is also a failsafe for JS-enabled-but-bundle-failed: the inline script
drops `.js` after 2.5s unless the reveal plugin has set `data-reveal-ready`.

The directive ships `data-reveal` via `getSSRProps` as well as on mount. Without
that, above-the-fold elements paint visible, snap to hidden on hydration, then
fade in.

## CVs and printing

Each founder page carries its CV in frontmatter and its bio in the markdown
body. **Download PDF** calls `window.print()`, so the PDF cannot drift from the
page. Site chrome and the sidebar drop out; `.qh-print-keep` stops an entry
breaking across pages.

## Known gaps

- Contact is a `mailto:` link. No form, because the site is fully static.
- No imagery yet. `cover` on projects and `avatar` on people are wired through
  `@nuxt/image` but unused. Founder cards fall back to initials.
- Employment history in both CVs is placeholder.
- The EICS 2027 paper has no `pdf:` link yet, and is marked `under-review`.
- Social links in `app/app.config.ts` are placeholder.
