// Merged letter-word data + helpers for the GEO letter-page upgrade (Dec 2026).
// Word rows come from lib/content/letter-words/part1–4.ts (one row per ABC queue
// word: IPA, Chinese meaning, example sentence, theme). Video links are joined
// at render time from lib/content/word-videos.ts (real public links only);
// words without a video are listed text-only, never with an invented link.
import { toTraditional } from '@/lib/i18n/traditional'
import { findWordVideo } from '@/lib/content/word-videos'
import { getLetterGuide } from '@/lib/content/letters'
import type { Letter } from '@/lib/letters'
import type { FaqEntry } from '@/lib/seo/schema'
import type { LetterWordRow, WordTheme } from './types'
import { LETTER_WORDS_PART1 } from './part1'
import { LETTER_WORDS_PART2 } from './part2'
import { LETTER_WORDS_PART3 } from './part3'
import { LETTER_WORDS_PART4 } from './part4'

export type { LetterWordRow, WordTheme } from './types'

const PARTS = [LETTER_WORDS_PART1, LETTER_WORDS_PART2, LETTER_WORDS_PART3, LETTER_WORDS_PART4]

/** All queue words, grouped by letter, rows alphabetical within each letter. Do not hard-code a total count here or in public copy; the queue keeps growing. */
export const WORDS_BY_LETTER: Record<Letter, LetterWordRow[]> = (() => {
  const merged = {} as Record<Letter, LetterWordRow[]>
  for (const part of PARTS) {
    for (const [letter, rows] of Object.entries(part)) {
      merged[letter as Letter] = [...(merged[letter as Letter] ?? []), ...rows]
    }
  }
  for (const letter of Object.keys(merged) as Letter[]) {
    merged[letter] = [...merged[letter]].sort((a, b) => a.word.localeCompare(b.word))
  }
  return merged
})()

export function wordsForLetter(letter: Letter): LetterWordRow[] {
  return WORDS_BY_LETTER[letter] ?? []
}

/** Words of one theme across all letters, alphabetical. */
export function wordsForTheme(theme: WordTheme): LetterWordRow[] {
  return Object.values(WORDS_BY_LETTER)
    .flat()
    .filter((row) => row.theme === theme)
    .sort((a, b) => a.word.localeCompare(b.word))
}

/** Theme word counts, for deciding which theme pages have enough words. */
export const THEME_COUNTS: Record<WordTheme, number> = (() => {
  const counts = {
    animals: 0,
    food: 0,
    colors: 0,
    'body-parts': 0,
    'everyday-objects': 0,
    nature: 0,
    transport: 0,
  } as Record<WordTheme, number>
  for (const row of Object.values(WORDS_BY_LETTER).flat()) {
    if (row.theme) counts[row.theme] += 1
  }
  return counts
})()

/** Public video links for a word, in preference order YouTube → Instagram → TikTok. */
export function videoLinksForWord(word: string): { label: string; url: string }[] {
  const entry = findWordVideo(word)
  if (!entry) return []
  const links: { label: string; url: string }[] = []
  if (entry.youtubeUrl) links.push({ label: 'YouTube', url: entry.youtubeUrl })
  if (entry.instagramUrl) links.push({ label: 'Instagram', url: entry.instagramUrl })
  if (entry.tiktokUrl) links.push({ label: 'TikTok', url: entry.tiktokUrl })
  return links
}

/** Does the word have its own /words/<word> page (only the 96 video words do)? */
export function hasWordPage(word: string): boolean {
  return findWordVideo(word) !== undefined
}

const ROW_BY_WORD = new Map<string, LetterWordRow>(
  Object.values(WORDS_BY_LETTER)
    .flat()
    .map((row) => [row.word.toLowerCase(), row]),
)

/** Look up a word row (IPA, Simplified Chinese gloss, example, theme) by slug. */
export function findLetterWord(word: string): LetterWordRow | undefined {
  return ROW_BY_WORD.get(word.toLowerCase())
}

/** Simplified Chinese gloss from the letter-word bank, or null when missing. */
export function meaningForWord(word: string): string | null {
  return findLetterWord(word)?.zh ?? null
}

/**
 * Top direct-answer sentence for a letter page: names the letter's words and
 * how many there are. Generated from the word list so it stays true.
 */
export function letterWordsSummary(letter: Letter, locale: string): string {
  const rows = wordsForLetter(letter)
  const shown = rows.slice(0, 4)
  if (locale === 'en') {
    const names = shown.map((row) => row.word).join(', ')
    return `There are ${rows.length} English words that start with ${letter} for kids here — ${names}, and more. Learn them one by one with the videos below.`
  }
  const names = shown.map((row) => `${row.word}（${row.zh}）`).join('、')
  const zh = `以 ${letter} 开头的英文单词这里一共有 ${rows.length} 个：${names}等，跟着视频一个一个认，适合 3–6 岁孩子。`
  return locale === 'zh-hant' ? toTraditional(zh) : zh
}

/** 4 FAQs per letter page, answers built from that letter's real data. */
export function letterFaqs(letter: Letter, locale: string): FaqEntry[] {
  const rows = wordsForLetter(letter)
  const guide = getLetterGuide(letter, locale === 'zh-hant' ? 'zh-hant' : locale === 'en' ? 'en' : 'zh')
  const wordNames = rows.map((row) => row.word).join(locale === 'en' ? ', ' : '、')

  if (locale === 'en') {
    const withMeanings = rows.map((row) => `${row.word} (${row.zh})`).join(', ')
    return [
      {
        question: `What English words start with ${letter} for kids?`,
        answer: `The words on this page are: ${withMeanings}. Each one comes with its pronunciation, a simple example sentence, and a video where one is published.`,
      },
      {
        question: `How do you say the letter ${letter}?`,
        answer: `The letter ${letter} is named ${guide.name} and usually sounds ${guide.sound}. ${guide.tip}`,
      },
      {
        question: `How should kids learn ${letter} words?`,
        answer: `Start by listening: play the video, say the word out loud together, then point at the real thing — for example, say "${rows[0]?.word ?? ''}" while holding one. Two or three words a day is enough; repeat them the next day.`,
      },
      {
        question: `Where can I watch the ${letter} word videos?`,
        answer: `The videos for this letter are listed on this page, and every published ABC video is also on the EnWords YouTube channel. All of them are free and need no sign-up.`,
      },
    ]
  }

  const withMeanings = rows.map((row) => `${row.word}（${row.zh}）`).join('、')
  const zh: FaqEntry[] = [
    {
      question: `以 ${letter} 开头的英文单词有哪些？`,
      answer: `本页一共有 ${rows.length} 个：${withMeanings}。每个词都配有音标、中文意思、一句简单例句，有公开视频的还附视频链接。`,
    },
    {
      question: `${letter} 怎么读？`,
      answer: `字母 ${letter} 的字母名读作 ${guide.name}，常见发音是 ${guide.sound}。${guide.tip}`,
    },
    {
      question: `孩子怎么学 ${letter} 开头的单词？`,
      answer: `先听再说：放一遍视频，和孩子一起大声读出单词，再指一指身边的实物——比如读到 ${rows[0]?.word ?? ''}（${rows[0]?.zh ?? ''}）就指一指它。每天两三个词就够了，第二天再复习一遍。`,
    },
    {
      question: `${letter} 的单词视频在哪里看？`,
      answer: `本页下方列出了该字母的视频，有公开视频的单词在单词表里可以直接点开观看；全部 ABC 视频也在 EnWords 的 YouTube 频道上，免费，不用注册。`,
    },
  ]
  return locale === 'zh-hant'
    ? zh.map((entry) => ({ question: toTraditional(entry.question), answer: toTraditional(entry.answer) }))
    : zh
}
