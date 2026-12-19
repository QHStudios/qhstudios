/** Date formatting shared by CVs and project pages. */
export function useFormat() {
  /** "2025-06-01" becomes "1 June 2025". Returns the input if unparseable. */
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

  /** "2025-03" becomes "Mar 2025". Falls through for free text like "Summer 2024". */
  function shortDate(value?: string) {
    if (!value) return ''
    if (/^\d{4}$/.test(value)) return value
    const date = new Date(/^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value)
    if (Number.isNaN(date.getTime())) return value
    return new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' }).format(date)
  }

  /**
   * A CV date range, with open-ended roles reading as "Present". An entry with
   * no start date shows its end alone, so a current role whose start has not
   * been filled in reads "Present" rather than leaving the column empty.
   */
  function range(start?: string, end?: string) {
    const from = shortDate(start)
    const to = end ? shortDate(end) : 'Present'
    if (!from) return to
    return `${from} - ${to}`
  }

  return { longDate, shortDate, range }
}
