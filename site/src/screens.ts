export type ScreenName = 'month' | 'ledger' | 'insights' | 'profile' | 'fixed'

/** What scripts/capture-screens.mjs writes: the app's own markup and styles. */
interface Screens {
  css: string
  /** `@property` rules, which count only in the document. */
  props: string
  /** Long class lists that repeat; the markup refers to them as `~index`. */
  words: string[]
  tr: Record<ScreenName, string>
  en: Record<ScreenName, string>
}

const BOX =
  '.snap{position:absolute;left:0;top:0;width:390px;height:844px;overflow:hidden;transform-origin:0 0;color:var(--color-ink);background:var(--color-surface);letter-spacing:normal;text-align:start}'

async function load() {
  const response = await fetch('/screens.json')
  if (!response.ok) throw new Error(`screens.json: ${response.status}`)
  const screens = (await response.json()) as Screens

  const props = document.createElement('style')
  props.textContent = screens.props
  document.head.append(props)

  const sheet = new CSSStyleSheet()
  sheet.replaceSync(screens.css + BOX)

  return {
    sheet,
    html: (lang: 'tr' | 'en', name: ScreenName) =>
      screens[lang][name].replace(
        /class="~(\d+)"/g,
        (_, index: string) => `class="${screens.words[Number(index)]}"`,
      ),
  }
}

let loading: ReturnType<typeof load> | undefined

/** @returns The app's screens, fetched once for the whole page. */
export function loadScreens() {
  loading ??= load()
  return loading
}
