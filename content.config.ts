import { defineCollection, defineContentConfig, z } from '@nuxt/content'

/* ---------------------------------------------------------------------------
   Shared fragments
--------------------------------------------------------------------------- */

const link = z.object({
  label: z.string(),
  href: z.string(),
})

/** Free-form outbound links, e.g. { github: 'https://…', scholar: '…' }. */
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
    x: z.string().optional(),
    youtube: z.string().optional(),
  })
  .partial()

/** One row in a CV timeline — a job, a degree, a talk, a grant. */
const cvEntry = z.object({
  title: z.string(),
  org: z.string().optional(),
  location: z.string().optional(),
  /** Free text so "2021", "Mar 2021" and "2021-03" all work. */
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
    /**
     * Studio work. One file per project in content/projects/.
     * `prefix` keeps the folder intuitive while the URLs live at /work/…
     */
    projects: defineCollection({
      type: 'page',
      source: { include: 'projects/**/*.md', prefix: '/work' },
      schema: z.object({
        title: z.string(),
        /** One-line pitch, shown in listings and meta descriptions. */
        summary: z.string(),
        year: z.number(),
        /** Sorts alongside `year` for same-year projects. */
        date: z.string().optional(),
        status: z.enum(['live', 'in-progress', 'archived', 'concept']).default('live'),
        /** What the studio did. */
        role: z.string().optional(),
        client: z.string().optional(),
        stack: z.array(z.string()).default([]),
        tags: z.array(z.string()).default([]),
        /** People slugs from the `people` collection. */
        contributors: z.array(z.string()).default([]),
        links: z.array(link).default([]),
        cover: z.string().optional(),
        coverAlt: z.string().optional(),
        featured: z.boolean().default(false),
        /** Lower numbers float to the top within a year. `order` is an SQL
         *  keyword, hence `weight`. */
        weight: z.number().default(100),
        draft: z.boolean().default(false),
      }),
    }),

    /** Academic output. One file per paper in content/papers/. */
    papers: defineCollection({
      type: 'page',
      source: 'papers/**/*.md',
      schema: z.object({
        title: z.string(),
        /** Full author list in publication order, names as printed. */
        authors: z.array(z.string()),
        /** Journal, conference or repository name. */
        venue: z.string(),
        venueShort: z.string().optional(),
        year: z.number(),
        type: z
          .enum(['journal', 'conference', 'workshop', 'preprint', 'thesis', 'chapter', 'poster'])
          .default('conference'),
        abstract: z.string().optional(),
        doi: z.string().optional(),
        arxiv: z.string().optional(),
        pdf: z.string().optional(),
        code: z.string().optional(),
        dataset: z.string().optional(),
        /** Raw BibTeX; the UI offers a copy button. */
        bibtex: z.string().optional(),
        tags: z.array(z.string()).default([]),
        /** Highlight on the home page. */
        featured: z.boolean().default(false),
        draft: z.boolean().default(false),
      }),
    }),

    /** Founder profiles. One file per person in content/people/. */
    people: defineCollection({
      type: 'page',
      source: 'people/**/*.md',
      schema: z.object({
        name: z.string(),
        /** Used in URLs and to link projects/CVs to a person. */
        slug: z.string(),
        role: z.string(),
        /** Optional — rendered verbatim, never inferred. */
        pronouns: z.string().optional(),
        location: z.string().optional(),
        /** Short bio for cards; the markdown body holds the long version. */
        summary: z.string(),
        avatar: z.string().optional(),
        focus: z.array(z.string()).default([]),
        socials: socials.default({}),
        weight: z.number().default(100),
      }),
    }),

    /**
     * Live CVs. Multiple per person — content/cv/magnus-industry.md,
     * content/cv/magnus-academic.md, and so on.
     */
    cvs: defineCollection({
      type: 'page',
      source: 'cv/**/*.md',
      schema: z.object({
        /** Must match a `people` slug. */
        person: z.string(),
        /** Short id for the variant, e.g. "industry" or "academic". */
        variant: z.string(),
        /** Human label shown in the variant switcher. */
        label: z.string(),
        title: z.string(),
        /** Headline under the name, e.g. "Software Engineer & Researcher". */
        headline: z.string().optional(),
        summary: z.string().optional(),
        /** ISO date; drives the "last updated" stamp. */
        updated: z.string(),
        location: z.string().optional(),
        email: z.string().optional(),
        phone: z.string().optional(),
        website: z.string().optional(),
        socials: socials.default({}),
        /** Ordered CV body. Each section renders as a timeline or a list. */
        sections: z
          .array(
            z.object({
              title: z.string(),
              kind: z.enum(['timeline', 'list', 'grid']).default('timeline'),
              entries: z.array(cvEntry),
            }),
          )
          .default([]),
        /** Rendered as a compact two-column block, separate from sections. */
        skills: z
          .array(
            z.object({
              group: z.string(),
              items: z.array(z.string()),
            }),
          )
          .default([]),
        /** Show in the variant switcher and CV index. */
        listed: z.boolean().default(true),
        weight: z.number().default(100),
      }),
    }),

    /** Credits and thanks. One file per acknowledgement. */
    acknowledgements: defineCollection({
      type: 'page',
      source: 'acknowledgements/**/*.md',
      schema: z.object({
        name: z.string(),
        /** Groups the entry under a heading on the page. */
        category: z.string().default('People'),
        /** One line describing what they contributed. */
        role: z.string().optional(),
        href: z.string().optional(),
        weight: z.number().default(100),
      }),
    }),

    /**
     * Standalone editorial copy for the fixed routes (/about, /contact,
     * /acknowledgements). Rendered by their Vue pages, not by a catch-all.
     */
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
