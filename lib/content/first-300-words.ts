// The first-300-words list (GEO hub asset, Dec 2026): the themed words
// from the letter-word bank grouped by theme, topped up with eight
// everyday basics from the game bank (hello, numbers, colours) so the
// list is exactly 300. Every word has a /play/<slug> game page; words
// with a public video also link their /words/<word> page. If the themed
// bank grows, trim BASICS first to keep the total at 300.
import { wordsForTheme, type WordTheme } from '@/lib/content/letter-words'
import { findPlayWord } from '@/lib/content/play-words'

export const FIRST_300_PAGE_META = {
  zh: {
    title: '儿童英文 300 词清单：2–6 岁先学哪些单词（按主题）',
    description:
      '小孩学英文先学哪些单词？按动物、食物、颜色数字、身体部位、日常用品、自然、交通工具整理的 300 个基础英文单词，每个词配音标、中文意思，点开听发音、玩听音游戏，免费免注册。',
  },
  en: {
    title: 'First 300 English Words for Kids, by Theme (Ages 2–6)',
    description:
      'Which English words should kids learn first? 300 everyday words grouped by animals, food, colours and numbers, body parts, objects, nature and vehicles — each with pronunciation and a listening game. Free, no sign-up.',
  },
} as const

export type First300Word = {
  slug: string
  word: string
  ipa: string
  /** Simplified Chinese meaning; zh-hant converts at render time. */
  zh: string
  hasVideoPage: boolean
}

export type First300Group = {
  id: string
  labelZh: string
  labelEn: string
  words: First300Word[]
}

/** Everyday basics from the game bank, merged into the colours group. */
const BASICS = ['hello', 'one', 'two', 'three', 'blue', 'green', 'yellow', 'pink']

function toWord(slug: string, ipa: string, zh: string): First300Word {
  return {
    slug,
    word: slug.charAt(0).toUpperCase() + slug.slice(1),
    ipa,
    zh,
    hasVideoPage: findPlayWord(slug)?.hasVideoPage ?? false,
  }
}

function themeGroup(theme: WordTheme, labelZh: string, labelEn: string): First300Group {
  return {
    id: theme,
    labelZh,
    labelEn,
    words: wordsForTheme(theme).map((row) => toWord(row.word, row.ipa, row.zh)),
  }
}

export const FIRST_300_GROUPS: First300Group[] = [
  themeGroup('animals', '动物', 'Animals'),
  themeGroup('food', '食物', 'Food'),
  {
    id: 'colors-basics',
    labelZh: '颜色、数字与常用词',
    labelEn: 'Colours, numbers and everyday words',
    words: [
      ...wordsForTheme('colors').map((row) => toWord(row.word, row.ipa, row.zh)),
      ...BASICS.flatMap((slug) => {
        const play = findPlayWord(slug)
        return play ? [toWord(slug, play.ipa, play.zh)] : []
      }),
    ].sort((a, b) => a.slug.localeCompare(b.slug)),
  },
  themeGroup('body-parts', '身体部位', 'Body parts'),
  themeGroup('everyday-objects', '日常用品', 'Everyday objects'),
  themeGroup('nature', '自然', 'Nature'),
  themeGroup('transport', '交通工具', 'Vehicles'),
]

export const FIRST_300_WORDS: First300Word[] = FIRST_300_GROUPS.flatMap((group) => group.words)
