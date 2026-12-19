# Editing the site

Everything readable on qhstudios.dk lives in `content/` as markdown. Add a file,
it appears. Delete a file, it disappears.

Frontmatter is **type-checked at build time** against the schemas in
[`content.config.ts`](content.config.ts). A typo in a field name fails the build
with a message naming the file, rather than rendering a blank space in
production.

```bash
npm run dev      # changes appear immediately
npm run generate # what Cloudflare runs
```

**House style: no em-dashes.** Use commas, colons or full stops.

---

## Adding a project

Create `content/projects/<slug>.md`. The URL becomes `/work/<slug>`.

```yaml
---
title: Federated Reinforcement Learning for Recommendation Systems
summary: One sentence. Used on the card and as the meta description.
year: 2025
date: 2025-06-01          # optional, shown as "Updated"
status: archived          # live | in-progress | archived | concept
kind: MSc thesis          # optional kicker shown on the card
track: software           # software | games. Picks the colour: iris or ember
highlights:               # optional, up to four key figures
  - value: 19x
    label: smaller network footprint with federation
role: Design, implementation and evaluation
client: Acme A/S          # optional
stack: [Python, PyTorch, Raspberry Pi 5]
tags: [Federated learning, Edge computing]
contributors: [magnus, rasmus]     # founder slugs, links to their pages
collaborators:                     # everyone else, credited by name only
  - name: Kristian Kanstrup Johnsen
    role: Co-author
  - name: Sani Abdullahi
    role: Supervisor
links:
  - label: Read the thesis
    href: https://example.com
cover: /covers/thesis.png # optional, file goes in public/covers/
coverAlt: Description of the image  # omit if the image says nothing extra
featured: true
weight: 1                 # lower sorts first within a year
draft: false              # true hides it everywhere, including the sitemap
---

## The problem

Markdown body. Headings, lists, tables, blockquotes and fenced code blocks are
all styled.
```

Only `title`, `summary` and `year` are required. The first entry in `links`
renders as the filled primary button.

`contributors` and `collaborators` both appear under "Built by" on the project
page. Contributors must be founder slugs and become links to their pages;
collaborators are free-text names for co-authors, supervisors and anyone else
who does not have a page here.

`cover` is shown as a picture, in full colour: cropped to about 16:10 on the
project's card and to 21:9 across the top of its page. Keep the subject near the
middle so it survives both crops, and export it at around 1600px wide. The
cover of the project that leads the work list is also the picture in the
home-page hero. The two covers currently in `public/covers/` are stand-ins; see
the README for what they are.

`coverAlt` is optional and describes the image on the project page. On cards the
picture is decorative, because the card already says in text what the project
is.

`highlights` are the key figures: a short `value` set large, and a `label` that
finishes the sentence. The first two or three show on the card and all of them
form the "at a glance" strip on the project page. Only use figures that the body
below also states and explains. Quote a value that YAML would read as a number
(`'7'`), or the build fails.

`track` decides which colour marks the project: iris for `software`, ember for
`games`. It defaults to `software`.

Open work (`upcoming`, `live`, `in-progress`) is listed first. The first
project gets a wide card when the number of projects is odd.

---

## Adding a paper

Create `content/papers/<slug>.md`. The URL becomes `/papers/<slug>`.

There is **no papers index page**. Papers are listed on `/work`, but each keeps
its own page so citation URLs stay stable and Google Scholar can read the
`citation_*` meta tags.

```yaml
---
title: Federated Reinforcement Learning for Recommendation Systems
authors:                  # full list, in publication order, as printed
  - Magnus Quist
  - Rasmus Helleberg Eriksen
institution: University of Southern Denmark, Odense, Denmark   # optional
venue: 49th IEEE/ACM International Conference on Software Engineering (ICSE 2027)
venueShort: ICSE 2027     # optional, used on badges and in the hero
year: 2027
type: conference          # journal | conference | workshop | preprint
                          # thesis | chapter | poster
status: accepted          # published | accepted | under-review
                          # preprint | in-preparation
statusNote: Authors' preprint          # optional, shown beside the venue
project: federated-recommendation      # optional, slug of a project
highlights:               # optional, up to four key figures
  - value: '422'
    label: verified product replacements
abstract: >-
  Pasted verbatim. Rendered on the page and used as the meta description.

  A blank line becomes a paragraph break on the page. Add them at the
  seams, problem, system, evaluation, findings, and never reword.
doi: 10.0000/example      # bare DOI or full URL, both work
arxiv: 2501.00000         # bare id or full URL
pdf: https://example.com/thesis.pdf
code: https://github.com/…
dataset: https://example.com/data   # shown as "Replication package"
tags: [Federated learning, Edge computing]
bibtex: |                 # note the pipe, it keeps line breaks
  @mastersthesis{quist2025federated,
    title  = {…},
    author = {Quist, Magnus and Eriksen, Rasmus Helleberg},
    year   = {2025}
  }
---

Optional body: why you ran it this way, what you would do differently.
```

### Breaking up an abstract

A conference abstract is one paragraph by convention, and at several hundred
words that is a slab nobody reads on a screen. Put **blank lines** in the folded
`abstract:` block at the natural seams and the paper page renders them as
paragraphs. The meta description flattens them back to one line automatically.

Only whitespace may change. The abstract has to stay quotable against the
submitted version, so never reword it to make the breaks land better.

### Publication status matters

`status` defaults to `published`. Set it correctly, because it changes more than
a label:

| Status           | Badge shown | Google Scholar `citation_*` tags |
| ---------------- | ----------- | -------------------------------- |
| `published`      | no          | **yes**                          |
| `accepted`       | yes         | **yes**                          |
| `under-review`   | yes         | no                               |
| `preprint`       | yes         | no                               |
| `in-preparation` | yes         | no                               |

Anything short of `accepted` suppresses the Scholar citation tags. Emitting
those tags for a paper still in review would let Scholar index it as though it
had appeared, which misrepresents the record. Every status other than
`published` also adds a short note to the page saying where the paper stands;
the wording lives in `statusNote` in `app/composables/usePaper.ts`.

The most recent paper with status `accepted` or `published` is announced in the
pill above the home-page headline.

### Linking a paper to a project

Set `project:` to a project's slug (its filename without `.md`). This creates a
link in **both** directions automatically:

- The paper page shows a "From the project" card.
- The project page shows a "Publication" card.

An author whose name matches a founder is linked to their page.

Leave `project` out for standalone papers. Nothing else needs changing.

Author names matching a founder are **bolded automatically** in listings.

---

## Adding or editing a person

Create `content/people/<slug>.md`. **The filename must equal the `slug` field**,
because the build reads the directory to generate the founder routes.

One page holds both the bio (markdown body) and the CV (frontmatter). There is
one CV per person; the industry/academic split was removed.

```yaml
---
name: Magnus Quist
slug: magnus              # same as the filename
role: Co-founder, Software Engineer
location: Denmark
pronouns: …               # optional, rendered verbatim, never inferred
summary: >-
  Two sentences for cards and listings. The body below is the long version.
avatar: /people/magnus.jpg  # optional; omit and the name carries the row
focus: [Distributed systems, Backend engineering]
socials:
  github: https://github.com/…
  linkedin: …
  scholar: …
  orcid: …
  email: magnus@qhstudios.dk
weight: 1                 # ordering across the site

cv:
  headline: Software Engineer, distributed systems
  updated: 2026-08-05     # ISO date, shown as "Updated 5 August 2026"
  email: magnus@qhstudios.dk
  phone: '+45 …'          # optional
  website: https://qhstudios.dk
  summary: >-
    Two or three sentences at the top of the CV.

  sections:               # rendered in this order
    - title: Experience
      kind: timeline      # timeline | list | grid
      entries:
        - title: Co-founder and Software Engineer
          org: QH Studios
          location: Denmark
          start: 2024     # "2024", "2021-08" and "Summer 2024" all work
          end:            # omit for ongoing, renders as "Present"
          summary: One or two sentences of context.
          bullets:
            - Concrete, ideally quantified outcome.
          tags: [Python, Distributed systems]
          href: /papers/…  # optional, links the entry title

    - title: Publications
      kind: list
      entries:
        - title: Federated Reinforcement Learning for Recommendation Systems
          org: MSc thesis, with R. H. Eriksen
          start: 2025

  skills:
    - group: Languages
      items: [Python, TypeScript, Go, SQL]
---

Long-form bio in markdown.
```

`avatar` is the portrait: a tall crop on the person's card on `/` and `/about`,
and a wide one beside their name on their own page. The crop is lifted so a face
lands in frame. Head and shoulders is the shape to aim for. With no `avatar`
the card shows the studio's two discs instead.

### The three section kinds

| `kind`     | Layout                                    | Good for                    |
| ---------- | ----------------------------------------- | --------------------------- |
| `timeline` | Date column left, title/org/bullets right | Jobs, degrees               |
| `list`     | Year left, title and one line right       | Publications, talks, awards |
| `grid`     | Two columns, title plus short description | Certifications, languages   |

The page also collects automatically: projects listing the person in
`contributors`, and papers whose author list includes their surname.

### Printing a CV

Open a founder page and press **Download PDF** (or Ctrl/Cmd+P). Site chrome, the
sidebar and the button itself drop out, and the page reflows to A4 in
black-on-white. There is no separate PDF to regenerate; the page and the
download are the same source.

---

## Editing the fixed pages

`/about` and `/contact` read from `content/pages/about.md` and `contact.md`.

```yaml
---
title: Two engineers, one studio.     # the big headline
subtitle: The paragraph under it.
description: Meta description for search results and link previews.
---

Body copy.
```

---

## Things that are not in `content/`

Edit [`app/app.config.ts`](app/app.config.ts) for the studio name, tagline,
email, location, founding year, navigation and social links. It also holds the
two blocks that tell the studio's story:

- `studio.tracks`: the two panels under the home-page hero, currently
  "Software" and "Next".
- `studio.story`: the timeline on `/` and `/about`, oldest first. Add an entry
  when something worth a line happens, and give it a `to` if it has a page.

Edit the `site` block in [`nuxt.config.ts`](nuxt.config.ts) for the canonical
domain used by the sitemap and OG tags.

Edit the token block in [`app/assets/css/main.css`](app/assets/css/main.css) to
change colours. See the tables in [README.md](README.md#design-system), and
re-check contrast ratios if you do.

---

## Before going live

- [ ] Add the start date of Rasmus's Gibotech role to
      `content/people/rasmus.md`, and any earlier roles
- [ ] Fill in real social URLs in `app/app.config.ts`
- [ ] Add `pdf:` and `doi:` to the ICSE paper once the proceedings are out, and
      change its `status:` to `published`
- [ ] Confirm `hi@qhstudios.dk` is a real mailbox
- [ ] Run `npm run generate` once locally and check for schema errors
