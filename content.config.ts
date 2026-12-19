import { defineCollection, defineContentConfig, z } from '@nuxt/content'

/* ---------------------------------------------------------------------------
   Shared fragments
--------------------------------------------------------------------------- */

const link = z.object({
  label: z.string(),
  href: z.string(),
})

const socials = z
  .object({
    website: z.string().optional(),
    email: z.string().optional(),
    github: z.string().optional(),
    gitlab: z.string().optional(),
    linkedin: z.string().optional(),
    scholar: z.string().optional(),
    orcid: z.string().optional(),
    bluesky: z.string().optional(),
    mastodon: z.string().optional(),
  })
  .partial()

/**
 * A key figure: a short value set large, and the sentence that gives it
 * meaning. Shown as the "at a glance" strip on a project or paper page and on
 * its card. Every figure must already be stated in the body below it.
 */
const highlight = z.object({
  value: z.string(),
  label: z.string(),
})

/** One row in a CV timeline: a job, a degree, a talk. */
const cvEntry = z.object({
  title: z.string(),
  org: z.string().optional(),
  location: z.string().optional(),
  /** Free text, so "2021", "Mar 2021" and "2021-03" all work. */
  start: z.string().optional(),
  /** Omit for ongoing roles; the UI renders "Present". */
  end: z.string().optional(),
  summary: z.string().optional(),
  bullets: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  href: z.string().optional(),
})

/* ---------------------------------------------------------------------------
   Collections
--------------------------------------------------------------------------- */

export default defineContentConfig({
  collections: {
    /** Projects. One file per project, served under /work. */
    projects: defineCollection({
      type: 'page',
      source: { include: 'projects/**/*.md', prefix: '/work' },
      schema: z.object({
        title: z.string(),
        summary: z.string(),
        /** For `upcoming` work this is the year we expect it, not a ship date. */
        year: z.number(),
        date: z.string().optional(),
        status: z
          .enum(['upcoming', 'live', 'in-progress', 'archived', 'concept'])
          .default('archived'),
        /**
         * Whether this project has a write-up worth opening.
         *
         * Set `false` for announced work with nothing to read yet. The card
         * still appears, but it renders as plain content rather than as a
         * link.
         *
         * The markdown body is still the right place to keep notes; it just is
         * not published while this is false.
         */
        page: z.boolean().default(true),
        /** Shown as a small kicker on the card, e.g. "MSc thesis". */
        kind: z.string().optional(),
        /**
         * Which colour the project is marked with: iris for `software`,
         * ember for `games`.
         */
        track: z.enum(['software', 'games']).default('software'),
        /** Up to four key figures. See `highlight` above. */
        highlights: z.array(highlight).default([]),
        role: z.string().optional(),
        client: z.string().optional(),
        stack: z.array(z.string()).default([]),
        tags: z.array(z.string()).default([]),
        /** Founder slugs from the `people` collection. */
        contributors: z.array(z.string()).default([]),
        /**
         * Everyone else who worked on it: co-authors without a page here,
         * supervisors, collaborators. Credited by name, no link required.
         */
        collaborators: z
          .array(z.object({ name: z.string(), role: z.string().optional() }))
          .default([]),
        links: z.array(link).default([]),
        /**
         * A path under `public/`. Shown in full colour, cropped to a wide frame
         * (about 16:10 on a card, 21:9 on the project page), so the subject
         * should sit near the middle.
         */
        cover: z.string().optional(),
        /** Leave unset for imagery that carries no information of its own; it
            renders decorative rather than being described twice. */
        coverAlt: z.string().optional(),
        featured: z.boolean().default(false),
        weight: z.number().default(100),
        draft: z.boolean().default(false),
      }),
    }),

    /**
     * Papers keep their own pages and citation metadata, but no longer have an
     * index of their own: they are listed on /work. A paper may name the
     * project it came out of, and the project page lists it back.
     */
    papers: defineCollection({
      type: 'page',
      source: 'papers/**/*.md',
      schema: z.object({
        title: z.string(),
        authors: z.array(z.string()),
        /** Shared affiliation, shown once rather than repeated per author. */
        institution: z.string().optional(),
        venue: z.string(),
        venueShort: z.string().optional(),
        year: z.number(),
        type: z
          .enum(['journal', 'conference', 'workshop', 'preprint', 'thesis', 'chapter', 'poster'])
          .default('thesis'),
        /**
         * Publication state. Anything other than `published` or `accepted` is
         * badged on the page and suppresses the Google Scholar citation_* tags,
         * so work still under review is never indexed as though it appeared.
         */
        status: z
          .enum(['published', 'accepted', 'under-review', 'preprint', 'in-preparation'])
          .default('published'),
        /** Free text shown beside the status, e.g. "Round 1, submission 8586". */
        statusNote: z.string().optional(),
        abstract: z.string().optional(),
        /** Up to four key figures. See `highlight` above. */
        highlights: z.array(highlight).default([]),
        doi: z.string().optional(),
        arxiv: z.string().optional(),
        pdf: z.string().optional(),
        code: z.string().optional(),
        dataset: z.string().optional(),
        bibtex: z.string().optional(),
        tags: z.array(z.string()).default([]),
        /** Slug of a project in the `projects` collection, if this came from one. */
        project: z.string().optional(),
        featured: z.boolean().default(false),
        weight: z.number().default(100),
        draft: z.boolean().default(false),
      }),
    }),

    /**
     * Founders. One file per person, served at the site root (/magnus).
     * The bio lives in the markdown body, the CV in frontmatter, and both
     * render on the same page.
     */
    people: defineCollection({
      type: 'page',
      source: { include: 'people/**/*.md', prefix: '/' },
      schema: z.object({
        name: z.string(),
        /** Used in the URL and to link projects to a person. Match the filename. */
        slug: z.string(),
        role: z.string(),
        /** Optional. Rendered verbatim, never inferred. */
        pronouns: z.string().optional(),
        location: z.string().optional(),
        summary: z.string(),
        avatar: z.string().optional(),
        focus: z.array(z.string()).default([]),
        socials: socials.default({}),
        weight: z.number().default(100),

        /* --- CV ---------------------------------------------------------- */
        cv: z
          .object({
            headline: z.string().optional(),
            summary: z.string().optional(),
            /** ISO date, drives the "last updated" stamp. */
            updated: z.string(),
            email: z.string().optional(),
            phone: z.string().optional(),
            website: z.string().optional(),
            sections: z
              .array(
                z.object({
                  title: z.string(),
                  kind: z.enum(['timeline', 'list', 'grid']).default('timeline'),
                  entries: z.array(cvEntry),
                }),
              )
              .default([]),
            skills: z
              .array(z.object({ group: z.string(), items: z.array(z.string()) }))
              .default([]),
          })
          .optional(),
      }),
    }),

    /** Standalone copy for /about and /contact. */
    pages: defineCollection({
      type: 'page',
      source: { include: 'pages/**/*.md', prefix: '/' },
      schema: z.object({
        title: z.string(),
        subtitle: z.string().optional(),
        description: z.string().optional(),
      }),
    }),
  },
})
