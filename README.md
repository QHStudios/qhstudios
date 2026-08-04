# qhstudios.dk

Portfolio and research site for QH Studios — Magnus Quist and Rasmus Helleberg
Eriksen.

Nuxt 4 (Vue 3 + Vite + TypeScript), Tailwind CSS v4, `@nuxt/content` for
markdown, statically generated and deployed to Cloudflare Pages.

> **All content in `content/` is placeholder.** Every file is marked with an
> HTML comment near the top. See [CONTENT.md](CONTENT.md) for how to replace it.

---

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
```

| Script              | What it does                                          |
| ------------------- | ----------------------------------------------------- |
| `npm run dev`       | Dev server with HMR                                    |
| `npm run generate`  | Static build → `.output/public` (this is the deploy)   |
| `npm run preview`   | Serve the built output locally                         |
| `npm run typecheck` | `vue-tsc` over the whole project                       |
| `npm run deploy`    | Build, then `wrangler deploy` from your machine        |
| `npm run deploy:check` | Validate the Cloudflare config without deploying    |

## Deploying to Cloudflare

The site is fully prerendered, so it deploys as **static assets with no Worker
code** — no SSR runtime, nothing to bill for requests.

[`wrangler.jsonc`](wrangler.jsonc) declares that. It has no `main` entry point
on purpose. Without it, `wrangler deploy` assumes there is a Worker to run and
fails with `The entry-point file at "index.mjs" was not found.`

> ⚠️ **`name` in `wrangler.jsonc` must match the Cloudflare project already
> connected to this repo.** It is currently `qhstudios`. If your project is
> named anything else, change it — otherwise the deploy silently creates a
> second Worker and the domain keeps serving the old one.

### Do not remove `nitro.preset: 'static'`

Nitro auto-detects its host from the environment. Cloudflare's builder sets
`WORKERS_CI`, which flips the preset to `cloudflare-module` — and that preset
rewrites `wrangler.jsonc` into `.output/server/wrangler.json`, adding
`"main": "index.mjs"`. A prerendered site never produces that file, so the
deploy fails with:

```
Using redirected Wrangler configuration.
✘ [ERROR] The entry-point file at "index.mjs" was not found.
```

Pinning the preset in [`nuxt.config.ts`](nuxt.config.ts) stops the inference.
To reproduce a Cloudflare build locally:

```bash
WORKERS_CI=1 npm run generate
# Should print "Nitro preset: static" and create no .output/server/
```

If you ever *do* want server-side rendering, delete `wrangler.jsonc` and the
preset pin, and let Nitro's Cloudflare preset own the config — but then the site
is a Worker with per-request cost, not free static assets.

### If the repo is connected via Workers Builds (git-push deploys)

| Setting        | Value                                  |
| -------------- | -------------------------------------- |
| Build command  | `npm run generate`                     |
| Deploy command | `npx wrangler deploy`                  |
| Node version   | `20` or newer (`NODE_VERSION` env var) |

Leave the output directory blank — `wrangler.jsonc` points at `.output/public`.

### If it is an older Cloudflare Pages project

| Setting                | Value              |
| ---------------------- | ------------------ |
| Build command          | `npm run generate` |
| Build output directory | `.output/public`   |

Use `.output/public`, **not** `dist`. Nuxt symlinks `dist` to it, and handing a
symlink to a deploy tool is asking for trouble.

### Deploying by hand

```bash
npx wrangler login
npm run deploy
```

`public/_headers` supplies security and cache headers at the edge under both
Workers static assets and Pages. Unknown paths serve the prerendered `404.html`
with a real 404 status (`not_found_handling: "404-page"`).

When you point the domain at the project, confirm `site.url` in
[`nuxt.config.ts`](nuxt.config.ts) still reads `https://qhstudios.dk` — it drives
canonical URLs, the sitemap and OG tags.

---

## Project layout

```
app/
  assets/css/main.css      Design tokens, base styles, prose, print stylesheet
  components/              Shared UI (auto-imported, no import statements needed)
    OgImage/               Social card templates, rendered to PNG at build
  composables/useFormat.ts Date and list formatting
  layouts/                 default (full chrome) · document (CV pages)
  pages/                   File-based routing
  app.config.ts            Studio name, nav, email, socials — edit this first
content/                   All site copy, as markdown. See CONTENT.md
public/                    favicon, _headers
content.config.ts          Typed schemas for every content collection
nuxt.config.ts             Modules, site metadata, prerender config
```

## Routes

| Route                      | Source                                    |
| -------------------------- | ----------------------------------------- |
| `/`                        | `app/pages/index.vue`                     |
| `/work`, `/work/:slug`     | `content/projects/*.md`                   |
| `/papers`, `/papers/:slug` | `content/papers/*.md`                     |
| `/people/:slug`            | `content/people/*.md`                     |
| `/cv`                      | index of all CV variants                  |
| `/cv/:person`              | redirects to that person's first variant  |
| `/cv/:person/:variant`     | `content/cv/:person/:variant.md`          |
| `/about`, `/contact`, `/acknowledgements` | `content/pages/*.md` + collections |

## Design system

Two palettes, one contract. Tokens live in `:root` and `.dark` in
[`app/assets/css/main.css`](app/assets/css/main.css) and are exposed to Tailwind
through `@theme inline`, so every utility (`bg-bg`, `text-muted`, `border-line`,
`text-accent`) re-resolves when the theme flips.

| Token     | Light     | Dark      | Used for                      |
| --------- | --------- | --------- | ----------------------------- |
| `bg`      | `#ffffff` | `#0b0b0f` | Page background               |
| `surface` | `#fafafa` | `#121217` | Code blocks, insets           |
| `text`    | `#0b0b0f` | `#f2f2f5` | Primary ink                   |
| `muted`   | `#62626e` | `#9b9ba7` | Body copy                     |
| `faint`   | `#9a9aa6` | `#6c6c7a` | Metadata labels               |
| `line`    | `#e5e5ea` | `#24242c` | Hairlines — load-bearing here |
| `accent`  | `#4f46e5` | `#a79bff` | The single highlight colour   |

**To rebrand, edit those two blocks.** Nothing else hardcodes a colour, with one
deliberate exception: `app/components/OgImage/Studio.takumi.vue` uses literal hex
because the takumi renderer does not support CSS custom properties.

Typography is Inter (text) and JetBrains Mono (metadata, code), self-hosted by
`@nuxt/fonts` at build time — no runtime request to Google.

Component classes worth knowing, all defined in `main.css`:

- `.qh-container` — the page gutter; use it rather than re-deriving max-widths
- `.qh-label` — small-caps mono metadata label
- `.qh-link` — underline that draws in on hover
- `.qh-row` — index row whose rule turns accent on hover
- `.qh-tag`, `.qh-btn`, `.qh-btn-accent`
- `.qh-prose` — long-form markdown body

Theme preference follows the OS by default and persists in `localStorage` under
`qh-color-mode` once toggled.

## CVs and printing

Each CV is one markdown file whose frontmatter holds the structured history. The
page is styled for screen and for A4 in the same stylesheet; the **Download PDF**
button just calls `window.print()`, so the PDF can never drift from the web page.

Print rules live at the bottom of `main.css`. Anything marked `data-print="hide"`
or `print:hidden` is dropped from the printed page; `.qh-print-keep` prevents an
entry from breaking across pages.

## Adding a founder

1. Add `content/people/<slug>.md` — the filename must equal the `slug` field.
2. Add CVs under `content/cv/<slug>/`.
3. Reference the slug in project `contributors` lists.

The prerenderer enumerates `content/people/*.md` at build time to generate the
short `/cv/<slug>` URLs, so no config change is needed.

## Known gaps

- **Contact is a `mailto:` link.** No form, by design — the site is fully static.
  Adding one means a form service or a serverless function.
- **No images yet.** `cover` on projects and `avatar` on people are wired up
  through `@nuxt/image` but unused; drop files in `public/` and reference them.
- **`/cv/:person` uses a meta-refresh redirect**, not a 301. Fine for a
  convenience URL; upgrade to a `_redirects` entry if it ever matters for SEO.
- **Social links in `app.config.ts` are placeholders** — the GitHub URL points at
  a guessed org and LinkedIn is empty.
