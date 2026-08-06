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

The palette is **near-monochrome with a single saturated signal colour.** The
neutrals carry a few degrees of warmth; the rule when reaching for a new colour
is that you should not need one: the accent marks what is *active, current or
focused*, and everything else is a neutral.

Five things this palette is engineered around, because the first three are what
a generated theme looks like:

1. **One hue at a time, and it is chosen.** The default signal is a vermilion at
   full chroma — an instrument lamp, which is the one reference that covers both
   a systems studio and a games one. It is fully saturated precisely *because*
   it is used on almost nothing; the severity is in the area it occupies, not in
   how quiet the hue is. Four alternates ship alongside it; see *Accent
   switching*. This bullet used to read "no purple, violet or indigo, anywhere,
   in any tint", on the grounds that those are the tell of a generated theme.
   Violet is now one of the five, by request, and it meets the same contrast
   floor as the rest.
2. **No grey-on-grey body text,** in either theme. Every ink role is measured
   against the surface it sits on.
3. **Surfaces separate by tone, never by a `border-white/10` hairline.**
4. **The signal sits below the ink.** 5.6:1 against 15.4:1 in the dark, so it
   marks without competing with what it is marking.
5. **Structure carries no chroma.** Rules, panels and chrome are near-grey, which
   is what lets one signal still count as one. Photographs are the exception and
   are held at about a third of their saturation — see *Imagery* below.

Every colour is a `light-dark(LIGHT, DARK)` pair, so a theme switch flips exactly
one property — `color-scheme` — and every token follows. There is no second
palette block to keep in sync. Contrast ratios are measured against `ground` in
each theme.

| Token          | Light     | Dark      | Contrast    | Used for                            |
| -------------- | --------- | --------- | ----------- | ----------------------------------- |
| `ground`       | `#faf9f7` | `#1c1b19` |             | Page ground                         |
| `stage`        | `#f2f0ec` | `#24221f` |             | One step off: row hover, panels     |
| `raised`       | `#eae7e2` | `#2d2a27` |             | Two steps off                       |
| `sunken`       | `#f1efeb` | `#141312` |             | Code blocks, wells                  |
| `ink`          | `#1a1713` | `#f4f2ee` | 17.0 / 15.4 | Primary text                        |
| `muted`        | `#454039` | `#cdc7bd` | 9.8 / 10.2  | Body copy and labels                |
| `faint`        | `#625c52` | `#a49c90` | 6.3 / 6.3   | Metadata that recedes on purpose    |
| `line`         | `#e6e2db` | `#2b2926` |             | Rules — the layout is made of these |
| `line-strong`  | `#cbc5bb` | `#3e3b36` |             | The heavier rule                    |
| `control-line` | `#8a8378` | `#767065` | 3.6 / 3.5   | The edge of a button                |
| `accent`       | `#c0300b` | `#ff5c33` | 5.4 / 5.6   | Active state, current page, marks   |
| `plate`        | `#1f1d1a` | `#eeebe5` |             | The one inverted block per page     |

Neither ground is at the end of its range, and that is the point. The dark
ground used to be `#0a0b0d`, within a hair of black, and the site read as a cave:
near-black is not the same as dark, because it reads as an *absence* of light
rather than a low one, and everything laid on it floats in a void. A ground with
a value has things sitting on it.

**The accent carries meaning, not decoration.** It marks a project that is still
moving, the page you are on, the row your pointer is over, and the two tracks in
the home-page band. Nothing borrows it for emphasis — including the theme
control, which changes the lighting rather than where you are.

**The accent is never a field.** The contact block used to be a full bleed of
it; at that size a signal colour stops signalling and becomes a wall, so the one
large filled surface on the site is the achromatic `plate` instead. The plate
inverts the room, so it is dark in the light theme and light in the dark one.

### Theme switching

`prefers-color-scheme` decides by default, and **light wins when nothing is
stated.** This used to be dark, which made the studio's own look the one a
visitor with no stated preference landed in, and that was the single biggest
reason the site read as severe to anyone arriving cold. The system preference
still outranks the default: flipping it is a decision about which room to show
someone who has not said, not a licence to override someone who has.

A reader can override both with the control in the header; the choice is written
to `<html data-theme>` and to localStorage, and replayed by a one-line script in
the document head before the first paint, so an override never flashes the other
polarity.

Everything else is CSS, and every theme-conditional rule is written the same way
round: **daylight is the base case and the dark theme is the override.** That
applies to the grain blend mode, the font smoothing, the imagery opacities and
the theme control's own label ("Light" / "Dark", naming the theme it switches
to, via `.qh-only-light` / `.qh-only-dark`) — so the button reads correctly in
the prerendered HTML, before any JavaScript has run. If the head script never
executes, the system preference still applies and only the override is lost.

### Accent switching

The signal colour is swappable from the header. Five palettes, selected by
`data-accent` on `<html>`, stored under `qh-accent` and replayed by the same
head script that replays the theme. With no attribute the base `:root` block
applies and the site is vermilion, so the default costs nothing.

| Accent      | Light     | Dark      | Contrast  |
| ----------- | --------- | --------- | --------- |
| `vermilion` | `#c0300b` | `#ff5c33` | 5.4 / 5.6 |
| `rose`      | `#c01e61` | `#f75c96` | 5.5 / 5.7 |
| `violet`    | `#7a3ad4` | `#a377f5` | 5.9 / 5.3 |
| `azure`     | `#0f5dcd` | `#5596f5` | 5.8 / 5.8 |
| `emerald`   | `#0c7442` | `#25ab6e` | 5.6 / 5.8 |

Four rules keep this from being a way to break the design:

1. **Every accent lands between 5.3:1 and 5.9:1 on its own ground.** The accent
   carries text — index numerals, active statuses, the resting hairline under
   every link — so this is a floor. It is also a ceiling: an accent measurably
   louder than the ink beside it stops marking what is active and starts
   shouting over it.
2. **Light values are dark and dark values are light,** so `accent-ink` can be
   white on paper and the ground colour after hours, and a filled button works
   in both.
3. **`dim` moves away from the ground, not towards it.** On paper a pressed
   button deepens; after hours it brightens. The original vermilion `dim` went
   darker in the dark theme and dropped the primary button's own label to 4.2:1,
   under AA — that is fixed for all five.
4. **Nothing else is tinted.** Neutrals never follow the accent, which is the
   whole reason five hues can share one design.

The swatches paint themselves from the same token blocks that paint the page —
each block is selected by `:root[data-accent=…]` *and* by `.qh-swatch[data-accent=…]`,
and a custom property set on an element beats what it inherits. So the hex
values exist once. Which swatch is current is drawn by CSS from the attribute,
so it is correct in the prerendered HTML before hydration; `aria-pressed` is the
one part that cannot be, and waits.

> **If you change a colour, re-check the ratio.** An earlier light palette had
> metadata labels at 2.78:1, which is what made them hard to read.

### Atmosphere

Depth comes from **film grain** over the whole viewport (`body::after`), not from
a blurred gradient glow behind the hero. It is one fixed, static noise tile: it
belongs to the screen rather than to the document, which is what makes it read as
a projected surface instead of a texture pasted onto a div. It is hidden in
print, where it would render as a grey wash.

### Imagery

Photographs are never framed pictures. A project's `cover` sits against the
right edge of its log row and again against the right edge of its masthead,
masked to nothing before it reaches the text — the image is the row's own ground
getting denser towards the outside of the page, so a log with pictures in it is
still a log rather than a grid of cards. Pick images with the subject to the
right and air to the left; a centred screenshot loses its middle.

**Founder portraits use the same slot**, via the same `.qh-row-media` classes.
They started as a small square in the left gutter, which made the people list
the one list on the site with a different anatomy from every other one. The
`.qh-row-media-face` modifier lifts the crop to `50% 26%`: every slot here is
wider than it is tall, a face sits high in its frame, and a centred crop takes a
band across the chin. That number is tuned against a specific photograph rather
than derived — a portrait framed very differently may want it moved.

**The row image has two forms, not one form and an absence.** Below `768px` it
is in flow above the entry, bleeding the full width of the viewport, keeping the
vertical mask so it still dissolves into the row rather than sitting in it as a
rectangle. Above `768px` it moves out of flow to the right edge and behind the
text. It used to be `display: none` on narrow screens, on the argument that a
phone has no room for a picture beside a title: the argument was right and the
conclusion was wrong. The fix for no room beside the title is to stop putting it
beside the title. Portraits take `4 / 3` in the narrow form where covers take
`16 / 8`, because 16:8 across a phone leaves a face as a band through someone's
eyes.

The narrow form survives `prefers-contrast: more`; the wide one does not.
Nothing is set over the in-flow version, so a reader who asked for more contrast
has no reason to lose it — the request is about legibility, not about disliking
photographs.

Every photograph on the site is held at **about half its saturation** at rest
and comes most of the way back under the pointer. This is the one exception to
"structure carries no chroma", and it is a narrow one: that rule is about UI,
and a photograph is not UI. Half is enough to warm a row and nowhere near enough
to compete with a fully saturated vermilion mark.

The opacities are theme-dependent, because a mid-tone photograph is darker than
the paper ground and lighter than the charcoal one — the same value reads
differently in each room. The gap between the two is narrow now that both sit
high; what is left is only what the ground underneath does to the image.

Images sit at `z-index: -1` inside a row that sets `isolation: isolate`. An
absolutely positioned child otherwise paints above the in-flow text regardless
of DOM order, and isolating first is what keeps the negative index from dropping
the image behind the page background entirely.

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
- **JetBrains Mono**, which is *not* here for code. It carries every label,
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
- Every project `cover` in `public/covers/` is a stand-in photograph, not our
  own work. They hold the layout until there are real screenshots or renders.
  Free under the [Unsplash licence](https://unsplash.com/license); attribution
  is not required but is owed:
  - `federated-recommendation.jpg` — [Jordan Harrison](https://unsplash.com/photos/40XgDxBfYXM)
  - `toit-fleet-management.jpg` — [Mathew Schwartz](https://unsplash.com/photos/iGheu30xAi8)
  - `untitled-game.jpg` — [Hermes Rivera](https://unsplash.com/photos/vwnjyKznYC0)
- Rasmus has no `avatar` yet. Drop a square photo at `public/people/rasmus.jpg`
  and add `avatar: /people/rasmus.jpg` to his frontmatter; until then his row
  carries on the name alone, which is what it did before either of us had one.
- The founder pages themselves do not show the portrait — only the rows on `/`
  and `/about` do.
- Employment history in both CVs is placeholder.
- The EICS 2027 paper has no `pdf:` link yet, and is marked `under-review`.
- Social links in `app/app.config.ts` are placeholder.
