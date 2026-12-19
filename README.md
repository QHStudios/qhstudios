# qhstudios.dk

Site for QH Studios: Magnus Quist and Rasmus Helleberg Eriksen.

Nuxt 4 (Vue 3 + Vite + TypeScript), Tailwind CSS v4, `@nuxt/content` for
markdown, statically generated and deployed to Cloudflare.

> The projects, the paper and the education entries are real, and so is the
> studio copy on `/about` and `/contact`. Still outstanding: Rasmus's earlier
> employment history, the start date of his current role, and the social URLs
> in `app/app.config.ts`.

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
| `/work`                | project cards plus a publications section    |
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
  assets/css/main.css      Design tokens, base, components, prose, motion, print
  components/              Shared UI (auto-imported)
    OgImage/               Social card template, rendered to PNG at build
  composables/             useFormat (dates), useProject and usePaper (labels
                           and rules), useTheme (the light/dark override)
  layouts/default.vue
  pages/                   File-based routing
  app.config.ts            Studio name, nav, email, tracks, story. Edit this first
content/                   All site copy, as markdown. See CONTENT.md
content.config.ts          Typed schemas for every collection
nuxt.config.ts             Modules, site metadata, prerender config
```

---

## Design system

**Two voices, two colours.** The studio is two engineers and one long argument,
and the design carries that as two signal colours on a quiet neutral ground.

- **Iris** is the settled voice. It marks the work that exists, the research,
  and everything navigational: links, focus rings, the reading-progress bar.
- **Ember** is the unsettled one. It marks what is still open or in motion, the
  line in the headline that will not sit straight, and any project filed under
  `track: games`.

Everything else is neutral. The two colours never blend into a gradient and are
never used for decoration: if something is iris or ember, it is telling you
whether it is settled or still open.

Tokens live in `:root` in [`app/assets/css/main.css`](app/assets/css/main.css)
and reach Tailwind through `@theme inline`. Every colour is a
`light-dark(LIGHT, DARK)` pair, so a theme switch flips exactly one property,
`color-scheme`, and every token follows. There is no second palette block to
keep in sync.

| Token           | Light     | Dark      | Contrast    | Used for                             |
| --------------- | --------- | --------- | ----------- | ------------------------------------ |
| `bg`            | `#f5f5f2` | `#0c0d10` |             | Page ground (`bg-canvas`)            |
| `surface`       | `#ffffff` | `#15171c` |             | Cards, the header bar                |
| `sunk`          | `#ecece7` | `#1d2027` |             | Chips, code, image placeholders      |
| `ink`           | `#0f1115` | `#f2f3f5` | 17.3 / 17.5 | Headings and primary text            |
| `body`          | `#3a3f4a` | `#c3c7d0` | 9.7 / 11.5  | Body copy                            |
| `soft`          | `#5c626e` | `#969ca8` | 5.6 / 7.0   | Metadata, captions, kickers          |
| `line`          | `#e2e2dc` | `#252830` |             | Card borders and rules               |
| `iris`          | `#3d35f5` | `#a09bff` | 6.4 / 8.0   | Finished work, research, links       |
| `ember`         | `#c2410c` | `#ff8a5c` | 4.7 / 8.4   | Open work, what is next (text-safe)  |
| `ember-display` | `#e8480f` | `#ff7a45` | 3.6 / 7.5   | Display-size type and fills only     |

Contrast is measured against `bg`. `iris-soft` and `ember-soft` are the tinted
backgrounds for badges and panels.

> **If you change a colour, re-check the ratio.** `ember-display` only clears
> the 3:1 bar for large text, which is why body-size ember text uses `ember`.

### Tone

Components never ask which colour they are. They paint with
`--qh-tone` and `--qh-tone-soft` (`text-tone`, `bg-tone-soft`), which default
to iris. A `.qh-track-software` or `.qh-track-games` class on any ancestor
switches them, so a card, a page or a timeline entry changes colour by setting
one class. A project picks its class from the `track` field in its frontmatter
(see `trackClass` in `useProject`).

### Themes

`prefers-color-scheme` decides by default, and light wins when nothing is
stated. A reader can override it with the control in the header; the choice is
written to `<html data-theme>` and to localStorage, and replayed by a one-line
script in the document head before the first paint, so an override never
flashes the other theme.

The dark feature panel (`.qh-inverse`, used for publications) reuses the same
mechanism: it sets `color-scheme: dark` on itself, so every token inside it
resolves to its dark value in either theme. It needs no colours of its own.

> **The token block is declared on `:root, .qh-inverse`, and that is load
> bearing.** The production build rewrites `light-dark()` into a fallback that
> resolves where a token is declared, so a token only inherited from `:root`
> arrives already resolved to the page's theme. Without `.qh-inverse` in that
> selector the panel is dark in `nuxt dev` and light in the built site. Check
> theme changes against `npm run generate`, not only the dev server.

### Typography

Three faces, self-hosted at build time by `@nuxt/fonts`:

- **Bricolage Grotesque** for display: headlines and key figures only.
- **Geist** for everything you read, at 17px with a 1.65 line height. Long-form
  prose is 18px on a 68-character measure.
- **Geist Mono** for small technical metadata: years, kickers, code.

Uppercase is reserved for `.qh-kicker` and `.qh-side-title`, labels of one to
three words. Anything longer is sentence case.

### Shape and depth

Cards have a 1.5rem radius, a hairline border and a faint shadow; controls and
chips are full pills. A card that is a link lifts under the pointer. In the dark
theme shadows disappear into the ground, so the border does the separating.

### Imagery

Covers and portraits are shown as pictures: full colour, in a rounded frame,
cropped with `object-fit: cover`. A project with no `cover`, or a person with no
`avatar`, gets `MediaFallback`: two large discs in the current tone. It is a
designed stand-in, not a generated initials badge.

### The hero

"Two engineers." sits square on a faint dot grid. "One long argument." hangs
from its left end at a couple of degrees, in ember, and swings into that
position on load (`.qh-misbehave`). The 404 page uses the same device ("This
page lost the argument."). Under `prefers-reduced-motion` the line stays tilted
and does not swing.

The headline lives in `app/pages/index.vue`, and the same words are the
`tagline` in `app/app.config.ts`, which feeds the footer and the social cards.
Change both together.

Beside it, the collage holds a picture of the work and a note about the most
recent paper. The picture is the cover of whatever leads the work list: open
work first, otherwise the latest write-up. Both are links, and both are read
from content.

Nothing is announced at the moment, so the second panel under the hero is
labelled "Next", and it and the last timeline entry say that what comes next is
undecided. `track: games` is still available on a project and marks it in
ember.

### Motion

Three things move, and none of them needs JavaScript:

1. `.qh-enter` staggers a masthead in on page load. A plain CSS animation, so
   nothing is hidden waiting for a script.
2. `.qh-reveal` lets a block rise into place as it scrolls into view, using a
   scroll-driven animation (`animation-timeline: view()`). It lives inside
   `@supports`: a browser without it simply shows the content, so it cannot
   strand anything. It never runs under `prefers-reduced-motion` or in print.
3. `.qh-progress` is the reading-progress bar on project and paper pages,
   driven by the document scroll position the same way.

The one scripted nicety is the "On this page" list (`PageToc`), which marks the
section being read with an `IntersectionObserver`. Without JavaScript it is
still a working list of anchors.

### Classes worth knowing

All in `main.css`:

- `.qh-shell` the page gutter, `.qh-section` / `.qh-section-tight` vertical rhythm
- `.qh-display`, `.qh-h1`, `.qh-h2`, `.qh-h3`, `.qh-lede` the type scale
- `.qh-kicker` a section label with a tone dot, `.qh-meta` / `.qh-data` secondary text
- `.qh-btn`, `.qh-btn-primary`, `.qh-btn-quiet`, `.qh-link`, `.qh-back`
- `.qh-chip` a neutral pill, `.qh-badge` a pill in the current tone
- `.qh-card`, `.qh-card-link`, `.qh-panel`, `.qh-inverse` the surfaces
- `.qh-media` a picture frame, `.qh-stat-value` / `.qh-stat-label` a key figure
- `.qh-prose` long-form markdown body

### House style

**No em-dashes anywhere on the site.** Use commas, colons or full stops. This
includes UI strings, not just content: CV date ranges render as `2023 - 2025`
and page titles join with a middle dot.

## Storytelling

The home page is ordered as a story rather than as a list: what the studio is
(hero), what it works on and what is next, what was built, the research that came out of it, how
it got here, who is behind it, and how to ask about it.

Three pieces of content drive that, and all three are edited as data:

- **Key figures.** `highlights` in a project's or paper's frontmatter, up to
  four `{ value, label }` pairs. They appear on the card, as the "at a glance"
  strip on the page, and on the publication panel. Every figure must also be
  stated, with its context, in the body.
- **The story so far.** `studio.story` in `app/app.config.ts`, oldest first.
  Rendered by `StoryTimeline` on `/` and `/about`.
- **The two panels under the hero.** `studio.tracks` in `app/app.config.ts`.

Project pages end with a "Next" card that walks the same order as the work
index and wraps, so a write-up never ends on a dead end.

On `/` and `/work` the first project gets a wide card only when the number of
projects is odd, so no card is ever left alone beside an empty column.

## CVs and printing

Each founder page carries its CV in frontmatter and its bio in the markdown
body. **Download PDF** calls `window.print()`, so the PDF cannot drift from the
page. Site chrome, the portrait and the sidebar drop out, cards lose their
borders, and `.qh-print-keep` stops an entry breaking across pages.

## Known gaps

- Contact is a `mailto:` link. No form, because the site is fully static.
- The covers for the two software projects are stand-in photographs, not our
  own work. They hold the layout until there are real screenshots or renders.
  Free under the [Unsplash licence](https://unsplash.com/license); attribution
  is not required but is owed:
  - `federated-recommendation.jpg`: [Jakub Kapusnak](https://unsplash.com/photos/vnNFWKY7Tj4),
    a fruit stand at a market in Copenhagen
  - `toit-fleet-management.jpg`: [Vishnu Mohanan](https://unsplash.com/photos/r98pDCvbcfM),
    an ESP32 development board on a breadboard
  - `untitled-game.jpg` (no longer used): [Hermes Rivera](https://unsplash.com/photos/vwnjyKznYC0)
- Rasmus has no `avatar` yet. Drop a photo at `public/people/rasmus.jpg` and add
  `avatar: /people/rasmus.jpg` to his frontmatter; until then his card shows the
  disc stand-in.
- Rasmus's Gibotech entry has no `start` date, so its date column reads
  "Present". His roles before it are not listed.
- The ICSE 2027 paper has no `pdf:` or `doi:` link yet. Add them when the
  proceedings are out and change `status` to `published`.
- Social links in `app/app.config.ts` are placeholder.
- `public/_redirects` sends the retired `/papers/nudging-at-the-edge` URL to the
  ICSE paper, and the removed `/work/untitled-game` to `/work`.
