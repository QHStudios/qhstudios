# Editing the site

Everything readable on qhstudios.dk lives in `content/` as markdown. Add a file,
it appears. Delete a file, it disappears. There is no CMS and no database to
keep in sync.

Frontmatter is **type-checked at build time** against the schemas in
[`content.config.ts`](content.config.ts). A typo in a field name fails the build
with a message naming the file, rather than rendering a blank space in
production.

```bash
npm run dev      # changes appear immediately
npm run generate # what Cloudflare runs
```

---

## Adding a project

Create `content/projects/<slug>.md`. The URL becomes `/work/<slug>`.

```yaml
---
title: Atlas
summary: One sentence. Shown in listings and used as the meta description.
year: 2025
date: 2025-06-18          # optional, sorts within a year and shows as "Updated"
status: live              # live | in-progress | archived | concept
role: Design, architecture and implementation
client: Acme A/S          # optional, omit for studio projects
stack: [TypeScript, Rust, PostgreSQL]
tags: [Data platform, Infrastructure]     # these drive the filter chips
contributors: [magnus, rasmus]            # people slugs
links:
  - label: Live site
    href: https://example.com
  - label: Repository
    href: https://github.com/…
cover: /images/atlas.png   # optional, put the file in public/images/
coverAlt: Screenshot of the Atlas lineage view
featured: true             # candidate for the home page
weight: 1                  # lower sorts first within its year
draft: false               # true hides it everywhere, including the sitemap
---

## The problem

Markdown body. Headings, lists, tables, blockquotes and fenced code blocks are
all styled. Code is highlighted with a light and a dark theme at once.
```

**Only `title`, `summary` and `year` are required.** Everything else has a
sensible default.

The first entry in `links` is rendered as the primary (filled) button.

---

## Adding a paper

Create `content/papers/<slug>.md`. The URL becomes `/papers/<slug>`.

```yaml
---
title: Detecting Semantic Schema Drift in Continuously Deployed Data Pipelines
authors:                   # full list, in publication order, as printed
  - Magnus Quist
  - Rasmus Helleberg Eriksen
venue: IEEE International Conference on Data Engineering (ICDE)
venueShort: ICDE
year: 2025
type: conference           # journal | conference | workshop | preprint
                           # thesis | chapter | poster
abstract: >-
  Pasted verbatim. Rendered above the body and used as the meta description.
doi: 10.0000/example.2025.002        # bare DOI or a full URL, both work
arxiv: 2501.00000                    # bare id or full URL
pdf: https://example.com/paper.pdf
code: https://github.com/…
dataset: https://example.com/data
tags: [Data engineering, Systems]
featured: true
bibtex: |                  # note the pipe — keeps line breaks intact
  @inproceedings{quist2025schema,
    title  = {…},
    author = {Quist, Magnus and Eriksen, Rasmus Helleberg},
    year   = {2025}
  }
---

Optional body — a plain-language summary, method notes, limitations.
```

Author names that match a founder's name are **bolded automatically** in listings,
so studio authorship is scannable.

BibTeX gets a copy button on the paper page and in the listing, and the
publications index offers a "copy all BibTeX" action for whatever is currently
filtered.

Paper pages also emit Google Scholar `citation_*` meta tags automatically.

---

## Adding or editing a CV

CVs live at `content/cv/<person>/<variant>.md` → `/cv/<person>/<variant>`.
A person can have any number of variants; `/cv/<person>` redirects to the first.

The structure lives in frontmatter so it can be laid out properly on screen and
on A4. The markdown body is appended at the end, for anything free-form.

```yaml
---
person: magnus             # must match a slug in content/people/
variant: industry          # appears in the URL
label: Industry            # appears in the variant switcher
title: Magnus Quist
headline: Software Engineer — distributed systems and data infrastructure
summary: >-
  Two or three sentences at the top of the document.
updated: 2026-01-15        # ISO date; shown as "Updated 15 January 2026"
location: Denmark
email: magnus@qhstudios.dk
phone: '+45 …'             # optional
website: https://qhstudios.dk
socials:
  github: https://github.com/…
  linkedin: …
  scholar: …
  orcid: …

sections:                  # rendered in this order
  - title: Experience
    kind: timeline         # timeline | list | grid
    entries:
      - title: Co-founder & Engineer
        org: QH Studios
        location: Denmark
        start: 2024        # "2024", "2021-08" and "Summer 2024" all work
        end:               # omit entirely for ongoing — renders as "Present"
        summary: One or two sentences of context.
        bullets:
          - Concrete, ideally quantified outcome.
          - Another one.
        tags: [Rust, TypeScript]
        href: https://…    # optional, links the entry title

  - title: Selected talks
    kind: list             # compact: title, org, right-aligned date
    entries:
      - title: Schema contracts, and why yours is a spreadsheet
        org: Some Conference
        start: 2025

skills:                    # rendered as a labelled two-column block
  - group: Languages
    items: [TypeScript, Rust, Go, Python, SQL]
  - group: Platform
    items: [Kubernetes, Terraform, AWS]

listed: true               # false hides it from /cv and the switcher
weight: 1                  # lower sorts first; the lowest is the default variant
---

## References

Available on request.
```

**The three section kinds:**

| `kind`     | Layout                                              | Good for                     |
| ---------- | --------------------------------------------------- | ---------------------------- |
| `timeline` | Date column left, title/org/bullets right           | Jobs, degrees, publications  |
| `list`     | One line each, date right-aligned                   | Talks, awards, service       |
| `grid`     | Two-column, title + short description               | Certifications, languages    |

**Printing.** Open any CV and hit *Download PDF* (or Ctrl/Cmd+P). Site chrome,
the variant switcher and the button itself drop out; the page reflows to A4 with
black-on-white type. There is no separate PDF to regenerate — the document and
the download are the same source.

---

## Adding a person

Create `content/people/<slug>.md`. **The filename must equal the `slug` field** —
the build reads the directory to generate CV routes.

```yaml
---
name: Magnus Quist
slug: magnus               # same as the filename
role: Co-founder · Engineering
location: Denmark
pronouns: …                # optional; rendered verbatim, never inferred
summary: >-
  Two sentences for cards and listings. The body below is the long version.
avatar: /images/magnus.jpg # optional
focus: [Distributed systems, Backend architecture]
socials:
  github: https://github.com/…
  linkedin: …
  scholar: …
  orcid: …
  email: magnus@qhstudios.dk
weight: 1                  # ordering across the site
---

Long-form bio in markdown.
```

Their page automatically collects: projects listing them in `contributors`,
papers whose author list includes their surname, and all their listed CVs.

---

## Adding an acknowledgement

Create `content/acknowledgements/<slug>.md`. Entries group by `category`.

```yaml
---
name: Open-source maintainers
category: Software         # becomes a section heading; any string works
role: Everything underneath
href: https://…            # optional, links the name
weight: 1
---

The thanks itself, in markdown.
```

---

## Editing the fixed pages

`/about`, `/contact` and the intro on `/acknowledgements` read from
`content/pages/about.md`, `contact.md` and `acknowledgements.md`.

```yaml
---
title: A two-person studio that builds and publishes.   # the big headline
subtitle: The paragraph under it.
description: Meta description for search results and link previews.
---

Body copy.
```

---

## Things that are *not* in `content/`

Edit [`app/app.config.ts`](app/app.config.ts) for the studio name, tagline,
email, location, founding year, navigation items and social links.

Edit the `site` block in [`nuxt.config.ts`](nuxt.config.ts) for the canonical
domain used by the sitemap and OG tags.

Edit the token blocks in [`app/assets/css/main.css`](app/assets/css/main.css) to
change colours — see the table in [README.md](README.md#design-system).

---

## Checklist before going live

- [ ] Replace every placeholder file in `content/` (each is marked with an
      `<!-- PLACEHOLDER -->` comment — `grep -r PLACEHOLDER content/`)
- [ ] Fill in real social URLs in `app/app.config.ts`
- [ ] Confirm `hello@qhstudios.dk` is a mailbox that exists
- [ ] Set the Cloudflare Pages build command to `npm run generate` and the output
      directory to `.output/public`
- [ ] Run `npm run generate` locally once and check the terminal for schema errors
