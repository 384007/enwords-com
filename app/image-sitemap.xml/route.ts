import { wordsForLetter } from '@/lib/content/letter-words'
import { PLAY_WORDS } from '@/lib/content/play-words'
import { WORD_VIDEO_ENTRIES, findWordVideo } from '@/lib/content/word-videos'
import wordImages from '@/lib/content/word-images.json'
import { getDictionary } from '@/lib/i18n'
import { LOCALES, localePath } from '@/lib/i18n/config'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS } from '@/lib/letters'
import { FLASHCARD_WORDS, gameHubImageAlt, wordImageAlt } from '@/lib/seo/image'
import { absoluteUrl } from '@/lib/seo/schema'
import { b2PosterUrl, resolveWordVideoMedia, resolveWordVideoMeta } from '@/lib/videos'

export const dynamic = 'force-static'

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

type ImageEntry = {
  loc: string
  title: string
  caption: string
}

function renderImageUrl(pageLoc: string, images: ImageEntry[]) {
  if (images.length === 0) return null
  return [
    '  <url>',
    `    <loc>${escapeXml(pageLoc)}</loc>`,
    ...images.flatMap((img) => [
      '    <image:image>',
      `      <image:loc>${escapeXml(img.loc)}</image:loc>`,
      `      <image:title>${escapeXml(img.title)}</image:title>`,
      `      <image:caption>${escapeXml(img.caption)}</image:caption>`,
      '    </image:image>',
    ]),
    '  </url>',
  ].join('\n')
}

export async function GET() {
  const seenImagesByLocale = new Set<string>()
  const wordImgMap = wordImages as Record<string, string>
  const urlNodes: string[] = []

  const claimImage = (locale: string, imageUrl: string) => {
    const key = `${locale}:${imageUrl}`
    if (seenImagesByLocale.has(key)) return false
    seenImagesByLocale.add(key)
    return true
  }

  // 1. Homepage hero illustration across all three locales.
  for (const locale of LOCALES) {
    const dict = getDictionary(locale)
    const heroUrl = absoluteUrl('/images/hero.webp')
    if (claimImage(locale, heroUrl)) {
      const node = renderImageUrl(absoluteUrl(localePath(locale)), [
        { loc: heroUrl, title: dict.meta.home.title, caption: dict.home.hero.imageAlt },
      ])
      if (node) urlNodes.push(node)
    }
  }

  // 2. Word pages take canonical priority for each word illustration / poster cover.
  for (const entry of WORD_VIDEO_ENTRIES) {
    const media = resolveWordVideoMedia(entry)
    const imgPath = wordImgMap[entry.word]
    const imageUrl = imgPath ? absoluteUrl(imgPath) : (media.posterUrl ?? media.thumbnailUrl)
    if (!imageUrl) continue

    for (const locale of LOCALES) {
      if (!claimImage(locale, imageUrl)) continue
      const { displayWord, meaning, title } = resolveWordVideoMeta(entry, locale)
      const caption = wordImageAlt({ word: displayWord, meaning, locale, context: 'word' })
      const node = renderImageUrl(absoluteUrl(localePath(locale, `/words/${entry.word}`)), [
        { loc: imageUrl, title, caption },
      ])
      if (node) urlNodes.push(node)
    }
  }

  // 3. Game hub hero mascot across all three locales.
  for (const locale of LOCALES) {
    const suiUrl = absoluteUrl('/images/game/sui-hero.webp')
    if (claimImage(locale, suiUrl)) {
      const caption = gameHubImageAlt(locale)
      const node = renderImageUrl(absoluteUrl(localePath(locale, '/game')), [
        { loc: suiUrl, title: caption, caption },
      ])
      if (node) urlNodes.push(node)
    }
  }

  // 4. Independent play-only word images (e.g. cliff) not already claimed by /words/[word].
  for (const word of PLAY_WORDS) {
    if (!word.image) continue
    const imageUrl = absoluteUrl(word.image)
    for (const locale of LOCALES) {
      if (!claimImage(locale, imageUrl)) continue
      const meaning = locale === 'en' ? word.zh : locale === 'zh-hant' ? word.zht : word.zh
      const caption = wordImageAlt({ word: word.word, meaning, locale, context: 'game' })
      const node = renderImageUrl(absoluteUrl(localePath(locale, `/play/${word.slug}`)), [
        { loc: imageUrl, title: `${word.word} — ${caption}`, caption },
      ])
      if (node) urlNodes.push(node)
    }
  }

  // 5. Guide page: printable A-Z flashcards (unique card posters not already claimed).
  for (const locale of LOCALES) {
    const images: ImageEntry[] = []
    for (let i = 0; i < LETTERS.length; i += 1) {
      const letter = LETTERS[i]
      const word = FLASHCARD_WORDS[i]
      const poster = b2PosterUrl(findWordVideo(word)?.b2Poster)
      if (!poster || !claimImage(locale, poster)) continue
      const row = wordsForLetter(letter).find((item) => item.word === word)
      const rawMeaning = row?.zh ?? ''
      const meaning = locale === 'en' ? '' : locale === 'zh-hant' ? toTraditional(rawMeaning) : rawMeaning
      const caption = wordImageAlt({ word, meaning, locale, context: 'flashcard', letter })
      images.push({ loc: poster, title: `${letter} — ${word}`, caption })
    }
    const node = renderImageUrl(absoluteUrl(localePath(locale, '/printable-flashcards')), images)
    if (node) urlNodes.push(node)
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ...urlNodes,
    '</urlset>',
    '',
  ].join('\n')

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=86400',
    },
  })
}
