import type { ProjectsCollectionItem } from '@nuxt/content'

/** Shared labels and rules for project records. */
export function useProject() {
  const statusLabel: Record<string, string> = {
    'upcoming': 'Upcoming',
    'live': 'Live',
    'in-progress': 'In progress',
    'archived': 'Completed',
    'concept': 'Concept',
  }

  /**
   * Work that is still moving. The accent colour exists to point at exactly
   * this, so nothing else on the site is allowed to borrow it for emphasis.
   */
  function isActive(status?: string) {
    return status === 'live' || status === 'in-progress'
  }

  /**
   * Announced, not started. Kept separate from `isActive` on purpose: both
   * carry the signal colour, but only one of them is a claim that something
   * exists, and the status chip draws the difference (solid ring versus
   * dashed).
   */
  function isUpcoming(status?: string) {
    return status === 'upcoming'
  }

  /**
   * Whether the entry has somewhere to go. Defaults to true, so a project file
   * that predates the `page` field keeps linking to its write-up.
   */
  function hasPage(project: Pick<ProjectsCollectionItem, 'path'> & { page?: boolean }) {
    return project.page !== false && Boolean(project.path)
  }

  /**
   * Split a project list into announced work and the numbered log.
   *
   * Both halves render as the same row; the split exists so the counter runs
   * only over entries that were finished. An upcoming project holding 01 would
   * push every real entry down a number and, worse, would keep doing it — the
   * log's numbering is supposed to be stable enough that "02" means the same
   * project next month.
   */
  function splitLog(projects?: ProjectsCollectionItem[] | null) {
    const all = projects ?? []
    return {
      upcoming: all.filter((p) => isUpcoming(p.status)),
      logEntries: all.filter((p) => !isUpcoming(p.status)),
    }
  }

  return { statusLabel, isActive, isUpcoming, hasPage, splitLog }
}
