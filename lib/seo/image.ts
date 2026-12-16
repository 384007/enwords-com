import type { Locale } from '@/lib/i18n/config'
import { toTraditional } from '@/lib/i18n/traditional'

export type WordImageContext = 'word' | 'game' | 'flashcard'

type WordImageAltInput = {
  word: string
  meaning?: string | null
  locale: Locale
  context: WordImageContext
  letter?: string
}

/**
 * Natural, trilingual image alt text for word illustrations, game cards, and flashcards.
 * Kept in one place so templates, ImageObject captions, and image-sitemap stay aligned
 * and zh-hant strictly uses Taiwan vocabulary (學英文 / 單字 / 列印).
 */
export function wordImageAlt({ word, meaning, locale, context, letter }: WordImageAltInput): string {
  const cleanMeaning = meaning?.trim() || ''

  if (locale === 'en') {
    if (context === 'game') {
      return `Picture card of "${word}" for kids learning English and Chinese word games`
    }
    if (context === 'flashcard') {
      return `Printable flashcard picture of "${word}" for kids learning letter ${letter ?? word.charAt(0).toUpperCase()} in English`
    }
    return `Cartoon illustration of "${word}" for kids learning English`
  }

  const zhMeaning = cleanMeaning ? `（${cleanMeaning}）` : ''
  let zhText: string
  if (context === 'game') {
    zhText = `适合小孩学英文的「${word}」${zhMeaning}单词游戏配图`
  } else if (context === 'flashcard') {
    zhText = `适合小孩学英语的字母 ${letter ?? word.charAt(0).toUpperCase()} 单词「${word}」${zhMeaning}可打印闪卡配图`
  } else {
    zhText = `适合小孩学英语的「${word}」${zhMeaning}卡通插图`
  }

  return locale === 'zh-hant' ? toTraditional(zhText) : zhText
}

export function gameHubImageAlt(locale: Locale): string {
  if (locale === 'en') {
    return 'Sui the mascot illustration for kids learning English word games'
  }
  const zhText = '瑞瑞吉祥物插图，陪小孩玩游戏学英语'
  return locale === 'zh-hant' ? toTraditional(zhText) : zhText
}

export function videoPosterAlt({
  word,
  meaning,
  locale,
}: {
  word: string
  meaning?: string | null
  locale: Locale
}): string {
  const cleanMeaning = meaning?.trim() || ''
  if (locale === 'en') {
    return `Video cover of "${word}" for kids learning English`
  }
  const zhMeaning = cleanMeaning ? `（${cleanMeaning}）` : ''
  const zhText = `适合小孩学英语的「${word}」${zhMeaning}单词视频封面`
  return locale === 'zh-hant' ? toTraditional(zhText) : zhText
}

export function defaultShareImageAlt(locale: Locale): string {
  if (locale === 'en') {
    return 'EnWords — Free ABC English & Word Games for Kids'
  }
  const zhText = 'EnWords — 免费儿童英语启蒙与 ABC 单词视频'
  return locale === 'zh-hant' ? toTraditional(zhText) : zhText
}

/** One familiar word per letter for /printable-flashcards and image-sitemap.xml. */
export const FLASHCARD_WORDS = [
  'apple', 'ball', 'cow', 'dog', 'egg', 'fish', 'goat', 'hen', 'igloo', 'juice',
  'kite', 'lion', 'moon', 'nest', 'onion', 'pig', 'queen', 'radio', 'sun', 'tent',
  'uncle', 'van', 'web', 'xray', 'yak', 'zoo',
] as const
