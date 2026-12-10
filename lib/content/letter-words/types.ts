// Word rows for the letter pages (GEO upgrade, Dec 2026).
// One row per ABC queue word. Video links are NOT stored here — they are
// joined at render time from lib/content/word-videos.ts (real public links
// only). IPA comes from the CMU pronouncing dictionary with hand fixes for
// words CMU lacks; zh meanings and example sentences were authored for
// this build. Parts are split by letter range and merged in index.ts.

export type WordTheme =
  | 'animals'
  | 'food'
  | 'colors'
  | 'body-parts'
  | 'everyday-objects'
  | 'nature'
  | 'transport'

export type LetterWordRow = {
  /** Lowercase queue word, e.g. 'apple'. */
  word: string
  /** IPA with slashes, e.g. '/ˈæpəl/'. */
  ipa: string
  /** Simplified Chinese meaning, e.g. '苹果'. */
  zh: string
  /** One simple English sentence using the word, for a 3–6-year-old. */
  example: string
  /** Theme for the theme pages, or null when the word fits no theme. */
  theme: WordTheme | null
}
