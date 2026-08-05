export type Accent = 'violet' | 'apricot' | 'sage' | 'sky'

const ORDER: Accent[] = ['violet', 'apricot', 'sage', 'sky']

/**
 * Resolves a card's pastel. An explicit `accent` in frontmatter wins; otherwise
 * items cycle through the set by position, so a list never repeats a colour
 * until it has used all four.
 */
export function useAccent() {
  function resolve(explicit: Accent | undefined, index = 0): Accent {
    return explicit ?? ORDER[index % ORDER.length]!
  }

  function cardClass(accent: Accent) {
    return `qh-card-${accent}`
  }

  return { resolve, cardClass, ORDER }
}
