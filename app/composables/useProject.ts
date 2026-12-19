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

  /** Work that is still moving. */
  function isActive(status?: string) {
    return status === 'live' || status === 'in-progress'
  }

  /** Announced, not finished. Kept separate from `isActive` on purpose. */
  function isUpcoming(status?: string) {
    return status === 'upcoming'
  }

  /** Anything not yet done: drawn with a live dot on its status badge. */
  function isMoving(status?: string) {
    return isActive(status) || isUpcoming(status)
  }

  /**
   * Whether the entry has somewhere to go. Defaults to true, so a project file
   * that predates the `page` field keeps linking to its write-up.
   */
  function hasPage(project: Pick<ProjectsCollectionItem, 'path'> & { page?: boolean }) {
    return project.page !== false && Boolean(project.path)
  }

  /**
   * The class that sets the tone for a project: iris for software, ember for
   * games. Everything inside that paints with `tone` follows it.
   */
  function trackClass(project?: { track?: string } | null) {
    return project?.track === 'games' ? 'qh-track-games' : 'qh-track-software'
  }

  /**
   * Open work first, then the finished entries in the order they were given.
   * The first card on a page is the wide one, and the thing still being built
   * is the one worth leading with.
   */
  function orderForDisplay(projects?: ProjectsCollectionItem[] | null) {
    const all = projects ?? []
    return [...all.filter((p) => isMoving(p.status)), ...all.filter((p) => !isMoving(p.status))]
  }

  /**
   * Whether the first card in a two-column grid should be the wide one. Only
   * with an odd number of projects: the wide card takes a full row, so an odd
   * count leaves an even one to pair up below it, and an even count pairs up
   * on its own. Either way no card is left alone beside an empty column.
   */
  function hasWideLead(count: number) {
    return count % 2 === 1
  }

  return {
    statusLabel,
    isActive,
    isUpcoming,
    isMoving,
    hasPage,
    trackClass,
    orderForDisplay,
    hasWideLead,
  }
}
