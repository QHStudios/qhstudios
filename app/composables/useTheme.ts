export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'qh-theme'

/**
 * The theme override, and nothing else.
 *
 * Almost all of the theming is CSS: `prefers-color-scheme` picks the palette,
 * `light-dark()` supplies both values for every token, and a reader who never
 * touches the control never needs a line of this file to run. What lives here
 * is only the override — the case where someone wants the site in a polarity
 * their system is not currently in.
 *
 * That override is written to `<html data-theme>` and to localStorage, and it is
 * replayed onto the document by the small head script in `nuxt.config.ts` before
 * the first paint. Storing it on the element rather than in a store is what lets
 * the CSS above be the single source of truth: nothing has to re-render for the
 * page to change polarity.
 */
export function useTheme() {
  /**
   * Null until the client says otherwise, which is the honest state on a
   * prerendered page: the server has no idea what the reader's system prefers,
   * so it renders markup that works either way and the CSS resolves it.
   */
  const theme = useState<Theme | null>('qh-theme', () => null)

  function read(): Theme {
    const attr = document.documentElement.dataset.theme
    if (attr === 'light' || attr === 'dark') return attr
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }

  function set(next: Theme) {
    document.documentElement.dataset.theme = next
    theme.value = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private mode, or storage is full. The theme still applies for this
      // page; it just will not survive a reload, which is a fine failure.
    }
  }

  function toggle() {
    set(read() === 'dark' ? 'light' : 'dark')
  }

  onMounted(() => {
    theme.value = read()

    // Only relevant while there is no override: once someone has chosen, the
    // system changing underneath them is not an instruction to undo it.
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const onChange = (event: MediaQueryListEvent) => {
      if (!document.documentElement.dataset.theme) theme.value = event.matches ? 'light' : 'dark'
    }

    media.addEventListener('change', onChange)
    onBeforeUnmount(() => media.removeEventListener('change', onChange))
  })

  return { theme, toggle }
}
