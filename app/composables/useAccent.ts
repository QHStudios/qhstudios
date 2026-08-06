export type Accent = 'vermilion' | 'emerald' | 'azure' | 'violet' | 'rose'

const STORAGE_KEY = 'qh-accent'

export const DEFAULT_ACCENT: Accent = 'vermilion'

/**
 * The palettes, in the order they appear in the control.
 *
 * Ordered by hue rather than by preference, so the row reads as a spectrum and
 * not as a ranking with the studio's own colour at the front. Vermilion still
 * sits first because it is the default, and a default at the end of a list is a
 * default nobody finds.
 *
 * The colour values are not here. They live in `main.css` beside every other
 * token, and the swatches paint themselves from the same blocks that paint the
 * page — see the accent section there for why.
 */
export const ACCENTS: { value: Accent; label: string }[] = [
  { value: 'vermilion', label: 'Vermilion' },
  { value: 'rose', label: 'Rose' },
  { value: 'violet', label: 'Violet' },
  { value: 'azure', label: 'Azure' },
  { value: 'emerald', label: 'Emerald' },
]

function isAccent(value: unknown): value is Accent {
  return ACCENTS.some((option) => option.value === value)
}

/**
 * The accent override, and nothing else.
 *
 * Deliberately the same shape as `useTheme`: the palette itself is CSS, the
 * choice is an attribute on `<html>`, and this file only records it. A reader
 * who never touches the control never needs a line of this to run — the base
 * `:root` block is vermilion and the site is correct without an attribute at
 * all.
 *
 * That override is written to `<html data-accent>` and to localStorage, and
 * replayed by the head script in `nuxt.config.ts` before the first paint, so
 * a stored accent never flashes the default first.
 */
export function useAccent() {
  /**
   * Null until the client says otherwise, which is the honest state on a
   * prerendered page: the server cannot know what someone chose on their last
   * visit. The visual selection does not wait for this — CSS draws it from the
   * attribute the head script already set — but `aria-pressed` does, because
   * there is no way to express a pressed state in a stylesheet.
   */
  const accent = useState<Accent | null>('qh-accent', () => null)

  function read(): Accent {
    const attr = document.documentElement.dataset.accent
    return isAccent(attr) ? attr : DEFAULT_ACCENT
  }

  function set(next: Accent) {
    document.documentElement.dataset.accent = next
    accent.value = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private mode, or storage is full. The accent still applies for this
      // page; it just will not survive a reload, which is a fine failure.
    }
  }

  onMounted(() => {
    accent.value = read()
  })

  return { accent, accents: ACCENTS, set }
}
