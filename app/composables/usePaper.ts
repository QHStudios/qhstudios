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

  /**
   * Only work that actually appeared should carry Google Scholar citation_*
   * tags. Emitting them for a submission still in review would let it be
   * indexed as though it had been published.
   */
  function isPublished(status?: string) {
    return status === 'published' || status === 'accepted'
  }

  /** Submissions in review get a visible badge; published work does not need one. */
  function needsStatusBadge(status?: string) {
    return Boolean(status) && status !== 'published'
  }

  return { typeLabel, statusLabel, isPublished, needsStatusBadge }
}
