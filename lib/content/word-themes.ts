// Theme pages for the GEO word-list upgrade (Dec 2026).
// A theme gets a page only when it has enough words (THEME_MIN_WORDS);
// the list is computed from the letter-word data, not hard-coded.
import { THEME_COUNTS } from '@/lib/content/letter-words'
import type { WordTheme } from '@/lib/content/letter-words/types'
import { toTraditional } from '@/lib/i18n/traditional'

export const THEME_MIN_WORDS = 6

export type WordThemeMeta = {
  slug: WordTheme
  labelZh: string
  labelEn: string
  titleZh: string
  titleEn: string
  descriptionZh: string
  descriptionEn: string
}

export const WORD_THEME_ORDER: WordTheme[] = [
  'animals',
  'food',
  'colors',
  'body-parts',
  'everyday-objects',
  'nature',
  'transport',
]

export const WORD_THEME_META: Record<WordTheme, WordThemeMeta> = {
  animals: {
    slug: 'animals',
    labelZh: '动物',
    labelEn: 'Animals',
    titleZh: '动物英文单词 · 儿童英语单词表',
    titleEn: 'Animal Words for Kids',
    descriptionZh:
      '动物英文单词表：猫、狗、熊、大象等动物单词，配音标、中文意思、一句简单例句和免费发音短视频，适合 2–6 岁孩子。',
    descriptionEn:
      'Animal words for kids: cat, dog, bear, elephant and more, with pronunciation, simple example sentences and free short videos for ages 2 to 6.',
  },
  food: {
    slug: 'food',
    labelZh: '食物',
    labelEn: 'Food',
    titleZh: '食物英文单词 · 儿童英语单词表',
    titleEn: 'Food Words for Kids',
    descriptionZh:
      '食物英文单词表：苹果、香蕉、蛋糕、鸡蛋等食物单词，配音标、中文意思、一句简单例句和免费发音短视频，适合 2–6 岁孩子。',
    descriptionEn:
      'Food words for kids: apple, banana, cake, egg and more, with pronunciation, simple example sentences and free short videos for ages 2 to 6.',
  },
  colors: {
    slug: 'colors',
    labelZh: '颜色',
    labelEn: 'Colors',
    titleZh: '颜色英文单词 · 儿童英语单词表',
    titleEn: 'Color Words for Kids',
    descriptionZh:
      '颜色英文单词表：红、黄、蓝、绿等颜色单词，配音标、中文意思、一句简单例句和免费发音短视频，适合 2–6 岁孩子。',
    descriptionEn:
      'Color words for kids: red, yellow, blue, green and more, with pronunciation, simple example sentences and free short videos for ages 2 to 6.',
  },
  'body-parts': {
    slug: 'body-parts',
    labelZh: '身体部位',
    labelEn: 'Body Parts',
    titleZh: '身体部位英文单词 · 儿童英语单词表',
    titleEn: 'Body Part Words for Kids',
    descriptionZh:
      '身体部位英文单词表：鼻子、眼睛、手、脚等身体单词，配音标、中文意思、一句简单例句和免费发音短视频，适合 2–6 岁孩子。',
    descriptionEn:
      'Body part words for kids: nose, eye, hand, foot and more, with pronunciation, simple example sentences and free short videos for ages 2 to 6.',
  },
  'everyday-objects': {
    slug: 'everyday-objects',
    labelZh: '日常用品',
    labelEn: 'Everyday Objects',
    titleZh: '日常用品英文单词 · 儿童英语单词表',
    titleEn: 'Everyday Object Words for Kids',
    descriptionZh:
      '日常用品英文单词表：包、杯子、帽子、门等常见物品单词，配音标、中文意思、一句简单例句和免费发音短视频，适合 2–6 岁孩子。',
    descriptionEn:
      'Everyday object words for kids: bag, cup, hat, door and more, with pronunciation, simple example sentences and free short videos for ages 2 to 6.',
  },
  nature: {
    slug: 'nature',
    labelZh: '自然',
    labelEn: 'Nature',
    titleZh: '自然英文单词 · 儿童英语单词表',
    titleEn: 'Nature Words for Kids',
    descriptionZh:
      '自然英文单词表：太阳、月亮、星星、雨、树、花等自然单词，配音标、中文意思、一句简单例句和免费发音短视频，适合 2–6 岁孩子。',
    descriptionEn:
      'Nature words for kids: sun, moon, star, rain, tree, flower and more, with pronunciation, simple example sentences and free short videos for ages 2 to 6.',
  },
  transport: {
    slug: 'transport',
    labelZh: '交通工具',
    labelEn: 'Vehicles',
    titleZh: '交通工具英文单词 · 儿童英语单词表',
    titleEn: 'Vehicle Words for Kids',
    descriptionZh:
      '交通工具英文单词表：公交车、汽车、火车、飞机等交通工具单词，配音标、中文意思、一句简单例句和免费发音短视频，适合 2–6 岁孩子。',
    descriptionEn:
      'Vehicle words for kids: bus, car, train, plane and more, with pronunciation, simple example sentences and free short videos for ages 2 to 6.',
  },
}

/** Themes with enough words to justify a page, in canonical order. */
export const QUALIFYING_THEMES: WordTheme[] = WORD_THEME_ORDER.filter(
  (theme) => THEME_COUNTS[theme] >= THEME_MIN_WORDS,
)

export function themeLabel(theme: WordTheme, locale: string): string {
  if (locale === 'en') return WORD_THEME_META[theme].labelEn
  const zh = WORD_THEME_META[theme].labelZh
  return locale === 'zh-hant' ? toTraditional(zh) : zh
}

export function themeLocalizedCopy(theme: WordTheme, locale: string) {
  const meta = WORD_THEME_META[theme]
  if (locale === 'en') {
    return {
      label: meta.labelEn,
      title: meta.titleEn,
      description: meta.descriptionEn,
    }
  }
  const t = (text: string) => (locale === 'zh-hant' ? toTraditional(text) : text)
  return {
    label: t(meta.labelZh),
    title: t(meta.titleZh),
    description: t(meta.descriptionZh),
  }
}
