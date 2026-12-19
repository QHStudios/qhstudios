/** Shared labels and rules for publication records. */
export function usePaper() {
  const typeLabel: Record<string, string> = {
    journal: 'Journal article',
    conference: 'Conference paper',
    workshop: 'Workshop paper',
    preprint: 'Preprint',
    thesis: 'Thesis',
    chapter: 'Book chapter',
    poster: 'Poster',
  }

  const statusLabel: Record<string, string> = {
    'published': 'Published',
    'accepted': 'Accepted',
    'under-review': 'Under review',
    'preprint': 'Preprint',
    'in-preparation': 'In preparation',
  }

  /** What the status means for a reader, shown beside the badge on the page. */
  const statusNote: Record<string, string> = {
    'accepted':
      'Accepted for publication and not yet in the proceedings. This page describes the authors\' version, and details may change before it appears.',
    'under-review':
      'Submitted and under review. It has not been accepted or published, and details may change.',
    'preprint': 'A preprint. It has not been peer reviewed.',
    'in-preparation': 'Still being written. Nothing here is final.',
  }

  /**
   * Only work that actually appeared, or has been accepted to, should carry
   * Google Scholar citation_* tags. Emitting them for a submission still in
   * review would let it be indexed as though it had been published.
   */
  function isPublished(status?: string) {
    return status === 'published' || status === 'accepted'
  }

  /** Published work needs no badge; everything else says where it stands. */
  function needsStatusBadge(status?: string) {
    return Boolean(status) && status !== 'published'
  }

  /**
   * One line for an announcement: "Paper accepted at ICSE 2027 SEIS". Empty
   * for states that are not news.
   */
  function announcement(paper?: { status?: string; venueShort?: string; venue?: string } | null) {
    if (!paper) return ''
    const where = paper.venueShort ?? paper.venue
    if (paper.status === 'accepted') return `Paper accepted at ${where}`
    if (paper.status === 'published') return `Paper published at ${where}`
    return ''
  }

  /** External destinations for a paper, in the order a reader wants them. */
  function resources(paper?: {
    pdf?: string
    doi?: string
    arxiv?: string
    code?: string
    dataset?: string
  } | null) {
    if (!paper) return []
    return [
      paper.pdf && { label: 'Read the PDF', href: paper.pdf },
      paper.doi && {
        label: 'DOI',
        href: paper.doi.startsWith('http') ? paper.doi : `https://doi.org/${paper.doi}`,
      },
      paper.arxiv && {
        label: 'arXiv',
        href: paper.arxiv.startsWith('http') ? paper.arxiv : `https://arxiv.org/abs/${paper.arxiv}`,
      },
      paper.code && { label: 'Code', href: paper.code },
      paper.dataset && { label: 'Replication package', href: paper.dataset },
    ].filter(Boolean) as { label: string; href: string }[]
  }

  return { typeLabel, statusLabel, statusNote, isPublished, needsStatusBadge, announcement, resources }
}
