# qhstudios.dk

Site for QH Studios: Magnus Quist and Rasmus Helleberg Eriksen.

Nuxt 4 (Vue 3 + Vite + TypeScript), Tailwind CSS v4, `@nuxt/content` for
markdown, statically generated and deployed to Cloudflare.

> The two projects, the thesis and the education entries are real, and so is the
> studio copy on `/about` and `/contact`. Still outstanding: Rasmus's earlier
> employment history (his CV lists only QH Studios), the social URLs in
> `app/app.config.ts`, and the details of the unannounced game, which is in the
> log as an `upcoming` entry with no write-up behind it.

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

**Two themes, one set of roles.** The site is a workshop with a build log in it,
lit two ways. Tokens live in `:root` in
[`app/assets/css/main.css`](app/assets/css/main.css) and reach Tailwind through
`@theme inline`.

The palette is **near-monochrome with a single muted signal colour.** The
neutrals carry only a trace of cold; the rule when reaching for a new colour is
that you should not need one: the accent marks what is *active, current or
focused*, and everything else is a neutral.

Five things this palette is engineered around, because the first three are what
a generated theme looks like:

1. **No purple, violet or indigo,** anywhere, in any tint. The signal is a sage
   lime at about half the saturation it started at: a status LED gone slightly
   grey, which is the one reference that covers both a systems studio and a
   games one.
2. **No grey-on-grey body text,** in either theme. Every ink role is measured
   against the surface it sits on.
3. **Surfaces separate by tone, never by a `border-white/10` hairline.**
4. **The signal sits below the ink.** 10:1 against 17:1 in the dark, so it marks
   without competing with what it is marking.
5. **Structure carries no chroma.** Rules, panels and chrome are near-grey, which
   is what lets one desaturated signal still count as one.

Every colour is a `light-dark(LIGHT, DARK)` pair, so a theme switch flips exactly
one property — `color-scheme` — and every token follows. There is no second
palette block to keep in sync. Contrast ratios are measured against `ground` in
each theme.

| Token          | Light     | Dark      | Contrast    | Used for                            |
| -------------- | --------- | --------- | ----------- | ----------------------------------- |
| `ground`       | `#f6f7f8` | `#0a0b0d` |             | Page ground                         |
| `stage`        | `#edeef0` | `#101215` |             | One step off: row hover, panels     |
| `raised`       | `#e4e6e9` | `#17191d` |             | Two steps off                       |
| `sunken`       | `#ebedee` | `#060708` |             | Code blocks, wells                  |
| `ink`          | `#14161a` | `#eef0f2` | 16.7 / 17.1 | Primary text                        |
| `muted`        | `#4c525a` | `#c1c6cb` | 7.3 / 11.4  | Body copy                           |
| `faint`        | `#686e76` | `#979da4` | 4.8 / 7.2   | Metadata                            |
| `line`         | `#dfe1e4` | `#1f2228` |             | Rules — the layout is made of these |
| `control-line` | `#84898f` | `#5a626c` | 3.3 / 3.2   | The edge of a button                |
| `accent`       | `#5f7029` | `#b0c07a` | 5.0 / 10.0  | Active state, current page, marks   |
| `plate`        | `#14161a` | `#e8eaec` |             | The one inverted block per page     |

**The accent carries meaning, not decoration.** It marks a project that is still
moving, the page you are on, the row your pointer is over, and the two tracks in
the home-page band. Nothing borrows it for emphasis — including the theme
control, which changes the lighting rather than where you are.

**The accent is never a field.** The contact block used to be a full bleed of
it; at that size a signal colour stops signalling and becomes a wall, so the one
large filled surface on the site is the achromatic `plate` instead. The plate
inverts the room, so it is dark in the light theme and light in the dark one.

### Theme switching

`prefers-color-scheme` decides by default, and dark wins when nothing is stated.
A reader can override it with the control in the header; the choice is written to
`<html data-theme>` and to localStorage, and replayed by a one-line script in the
document head before the first paint, so an override never flashes the other
polarity.

Everything else is CSS. The control's own label ("Light" / "Dark", naming the
theme it switches to) is picked by the same media query that picks the palette,
via `.qh-only-light` / `.qh-only-dark` — so the button reads correctly in the
prerendered HTML, before any JavaScript has run. If the head script never
executes, the system preference still applies and only the override is lost.

> **If you change a colour, re-check the ratio.** An earlier light palette had
> metadata labels at 2.78:1, which is what made them hard to read.

### Atmosphere

Depth comes from **film grain** over the whole viewport (`body::after`), not from
a blurred gradient glow behind the hero. It is one fixed, static noise tile: it
belongs to the screen rather than to the document, which is what makes it read as
a projected surface instead of a texture pasted onto a div. It is hidden in
print, where it would render as a grey wash.

### Shape and structure

Radius is `2px` — effectively square. Nothing casts a shadow, because nothing on
a flat stage floats; layering is done with tone. **The page is built out of
hairline rules and one shared gutter column** (`--qh-gutter`), so the section
headers, log rows, sidebars and CV all align to the same vertical seam.

Width is a tool rather than a constant. Three widths do the work: `.qh-shell`
for the log and the mastheads, a narrower reading column inside it (the prose
measure, and the 7/12 body column on detail pages), and `.qh-rule`, which
ignores the shell it sits inside and runs the full bleed of the viewport.

### Typography

Two faces with real contrast in role, both self-hosted at build time by
`@nuxt/fonts`:

- **Archivo**, an industrial grotesque, for display and body.
- **IBM Plex Mono**, which is *not* here for code. It carries every label,
  index, year, status and tag on the site. Metadata is mono, prose is grotesque,
  and that split is the type system.

Classes worth knowing, all in `main.css`:

- `.qh-shell` the page gutter, `.qh-rule` a full-bleed hairline
- `.qh-grid` the shared gutter grid every ruled list aligns to
- `.qh-mono` the metadata voice, `.qh-index` its accent variant
- `.qh-row` a build-log row, `.qh-row-title` its heading
- `.qh-status` the only chip left on the site, `.qh-tags` slash-separated metadata
- `.qh-lede` the paragraph under a masthead, held to a ~58-character measure
- `.qh-plate` the one inverted block, at most one per page
- `.qh-btn`, `.qh-btn-primary`, `.qh-btn-quiet`
- `.qh-link` underline that draws in
- `.qh-prose` long-form markdown body

### Motion

Deliberately very little. A single staggered entrance per page masthead
(`.qh-enter`), and the accent bar that wipes into a log row on hover.

**There is no scroll reveal, and no JavaScript involved in either.** Fading
every block in as it arrives is the most recognisable generated-site gesture
there is, and the machinery it needed was worse than the effect: content was set
to `opacity: 0` and waited for an `IntersectionObserver`, which meant a masthead
was invisible until the bundle loaded, guarded by an inline script and a 2.5s
failsafe timer. `.qh-enter` is a CSS `@keyframes` animation on page load. It
cannot strand content, because nothing is hidden waiting to be un-hidden.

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
