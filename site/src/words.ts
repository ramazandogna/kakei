import { computed } from 'vue'
import { useRoute } from 'vue-router'

export type Lang = 'tr' | 'en'

/** A sentence in both languages, Turkish first. */
export type Pair = readonly [tr: string, en: string]

export const LANG_KEY = 'kakei-site-lang'

/**
 * The page's language, its words and its numbers.
 *
 * Both languages stand next to each other where they are used: there are two,
 * and a sentence that is changed in one is then hard to forget in the other.
 *
 * @returns `lang`, `t`, which picks one of two sentences, and `yen`.
 * @example
 * const { t, yen } = useWords()
 * t('Ay', 'Month')
 * yen(10000) // ¥10.000 in Turkish, ¥10,000 in English
 */
export function useWords() {
  const route = useRoute()
  const lang = computed<Lang>(() => (route.meta.lang === 'en' ? 'en' : 'tr'))
  const t = (...pair: Pair) => pair[lang.value === 'tr' ? 0 : 1]
  /** Yen as the app prints it: ¥10.000 in Turkish, ¥10,000 in English. */
  const yen = (amount: number) =>
    `¥${new Intl.NumberFormat(lang.value === 'tr' ? 'tr-TR' : 'en-GB').format(Math.abs(amount))}`
  return { lang, t, yen }
}
