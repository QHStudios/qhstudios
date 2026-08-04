/** Presentation helpers shared across listings, CVs and detail pages. */
export function useFormat() {
  /** "2025-03-14" → "14 March 2025". Returns the input unchanged if unparseable. */
  function longDate(value?: string) {
    if (!value) return ''
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return value
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date)
  }

  /** "2025-03" → "Mar 2025". Falls through for free-text like "Summer 2024". */
  function shortDate(value?: string) {
    if (!value) return ''
    if (/^\d{4}$/.test(value)) return value
    const date = new Date(/^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value)
    if (Number.isNaN(date.getTime())) return value
    return new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(date)
  }

  /** A CV date range, with open-ended roles reading as "Present". */
  function range(start?: string, end?: string) {
    const from = shortDate(start)
    const to = end ? shortDate(end) : 'Present'
    if (!from) return to === 'Present' ? '' : to
    return `${from} — ${to}`
  }

  /** Zero-pads listing indices: 1 → "01". */
  function ordinal(index: number) {
    return String(index + 1).padStart(2, '0')
  }

  /**
   * Formats an author list for a citation line, bolding nobody — emphasis is
   * applied by the caller so it can highlight studio members.
   */
  function authorList(authors: string[]) {
    if (authors.length <= 2) return authors.join(' & ')
    return `${authors.slice(0, -1).join(', ')} & ${authors.at(-1)}`
  }

  return { longDate, shortDate, range, ordinal, authorList }
}
