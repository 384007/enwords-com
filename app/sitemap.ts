import type { MetadataRoute } from 'next'
import { CHINESE_LOCALES, LOCALE_META, LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { CONTENT_UPDATED } from '@/lib/content/guides'
import { PARENT_QUESTIONS } from '@/lib/content/parent-questions'
import { WORD_VIDEO_SLUGS } from '@/lib/content/word-videos'
import { QUALIFYING_THEMES } from '@/lib/content/word-themes'
import { PLAY_WORD_SLUGS } from '@/lib/content/play-words'
import { LETTERS, letterToSlug } from '@/lib/letters'
import { absoluteUrl } from '@/lib/seo/schema'
import { getPublishedVideos, getVideoDate } from '@/lib/videos'

export const dynamic = 'force-static'

type SitemapPage = {
  path: string
  locales: readonly Locale[]
  /** Real content date. Omitted when unknown, rather than guessed. */
  lastModified?: string
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const videos = await getPublishedVideos()

  const pages: SitemapPage[] = [
    { path: '', locales: LOCALES, lastModified: CONTENT_UPDATED },
    { path: '/letters', locales: LOCALES, lastModified: CONTENT_UPDATED },
    ...LETTERS.map((letter) => ({
      path: `/letters/${letterToSlug(letter)}`,
      locales: LOCALES,
      lastModified: '2026-12-11',
    })),
    { path: '/words', locales: LOCALES, lastModified: '2026-12-11' },
    // Word pages: only the 96 words with a real public video link.
    // No lastModified: no real publication date is known for the queue
    // videos, and the sitemap must not guess one.
    ...WORD_VIDEO_SLUGS.map((word) => ({
      path: `/words/${word}`,
      locales: LOCALES,
    })),
    // Theme word lists (GEO upgrade, Dec 2026): only themes with enough words.
    ...QUALIFYING_THEMES.map((theme) => ({
      path: `/words/${theme}`,
      locales: LOCALES,
      lastModified: '2026-12-11',
    })),
    { path: '/english-words-for-kids', locales: ['en'], lastModified: '2026-12-11' },
    { path: '/parents/teach-english-words', locales: ['zh'], lastModified: '2026-12-11' },
    { path: '/stories/garden-nest-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-11' },
    { path: '/stories/kitchen-cookie-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-11' },
    { path: '/stories/zoo-overnight-roar', locales: CHINESE_LOCALES, lastModified: '2026-12-11' },
    { path: '/stories/seaside-overnight-footprints', locales: CHINESE_LOCALES, lastModified: '2026-12-12' },
    { path: '/stories/forest-overnight-shadow', locales: CHINESE_LOCALES, lastModified: '2026-12-12' },
    { path: '/stories/rooftop-starlight-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-12' },
    { path: '/stories/farm-barn-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-13' },
    { path: '/stories/train-night-lights-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-13' },
    { path: '/stories/rainy-window-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-13' },
    { path: '/stories/breakfast-table-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-13' },
    { path: '/stories/snow-cabin-footprints-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-14' },
    { path: '/stories/morning-market-footprints-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-14' },
    { path: '/stories/kindergarten-classroom-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-14' },
    { path: '/stories/park-picnic-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/library-letter-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/swimming-pool-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/bakery-cake-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/aquarium-bucket-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/orchard-basket-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/vegetable-garden-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/dock-boat-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-15' },
    { path: '/stories/mountain-cabin-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-16' },
    { path: '/stories/lake-sunrise-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-16' },
    { path: '/stories/stream-stone-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-16' },
    { path: '/stories/rain-meadow-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-16' },
    { path: '/stories/night-balcony-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-16' },
    { path: '/stories/flower-shop-mystery', locales: CHINESE_LOCALES, lastModified: '2026-12-16' },
    { path: '/videos', locales: LOCALES, lastModified: CONTENT_UPDATED },
    { path: '/stories', locales: LOCALES, lastModified: CONTENT_UPDATED },
    { path: '/parents', locales: CHINESE_LOCALES, lastModified: CONTENT_UPDATED },
    { path: '/parents', locales: ['en'], lastModified: CONTENT_UPDATED },
    ...PARENT_QUESTIONS.map((question) => ({
      path: `/parents/${question.slug}`,
      locales: LOCALES,
      lastModified: question.updatedAt ?? CONTENT_UPDATED,
    })),
    { path: '/kids-learn-english', locales: CHINESE_LOCALES, lastModified: CONTENT_UPDATED },
    { path: '/kids-learn-english', locales: ['en'], lastModified: CONTENT_UPDATED },
    { path: '/kids-english-learning-methods', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/children-english-learning', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/children-english-enlightenment', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/children-english-textbooks', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/children-english-cartoons', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/age-guide', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/printable-flashcards', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/printable-worksheets', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/free-resources', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/kids-english-songs', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/phonics-for-kids', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/sight-words-for-kids', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/english-listening-for-kids', locales: LOCALES, lastModified: '2026-12-14' },
    { path: '/cvc-words-for-kids', locales: LOCALES, lastModified: '2026-12-14' },
    { path: '/english-games-for-kids', locales: LOCALES, lastModified: '2026-12-14' },
    { path: '/christmas-songs-for-kids', locales: LOCALES, lastModified: '2026-12-15' },
    { path: '/phonics-song-for-kids', locales: LOCALES, lastModified: '2026-12-15' },
    { path: '/english-stories-for-kids', locales: LOCALES, lastModified: '2026-12-15' },
    { path: '/phonics-games-for-kids', locales: LOCALES, lastModified: '2026-12-16' },
    { path: '/abc-tracing-for-kids', locales: LOCALES, lastModified: '2026-12-16' },
    { path: '/phonics-books-for-kids', locales: LOCALES, lastModified: '2026-12-16' },
    { path: '/spelling-games-for-kids', locales: LOCALES, lastModified: '2026-12-17' },
    { path: '/phonics-videos-for-kids', locales: LOCALES, lastModified: '2026-12-17' },
    { path: '/english-picture-books-for-kids', locales: LOCALES, lastModified: '2026-12-17' },
    { path: '/abc-song-for-kids', locales: LOCALES, lastModified: '2026-12-18' },
    { path: '/letter-sounds-for-kids', locales: LOCALES, lastModified: '2026-12-18' },
    { path: '/phonics-for-kindergarten', locales: LOCALES, lastModified: '2026-12-18' },
    { path: '/english-for-age-3-4', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/english-for-age-4-5', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/english-for-age-5-6', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/faq', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/first-300-english-words', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/english-learning-tools-comparison', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/graded-readers-comparison', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/parent-child-english-phrases', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/english-for-age-6-plus', locales: LOCALES, lastModified: '2026-12-13' },
    { path: '/enwords-vs-other-platforms', locales: LOCALES, lastModified: '2026-12-13' },
    // Learn-Chinese hub pages for the English audience (Dec 2026).
    { path: '/kids-learn-chinese', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/chinese-words-for-kids', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/pinyin-for-kids', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/chinese-flashcards-for-kids', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/mandarin-for-kids', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/chinese-songs-for-kids', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/chinese-numbers-for-kids', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/chinese-animals-for-kids', locales: ['en'], lastModified: '2026-12-13' },
    { path: '/game', locales: LOCALES, lastModified: '2026-12-12' },
    // Per-word listen-and-tap game pages (GEO, Dec 2026): one indexable
    // page per word in the merged game + ABC word bank.
    ...PLAY_WORD_SLUGS.map((slug) => ({
      path: `/play/${slug}`,
      locales: LOCALES,
      lastModified: '2026-12-12',
    })),
    { path: '/early-english', locales: CHINESE_LOCALES, lastModified: CONTENT_UPDATED },
    // /preschool is redirect-only (next.config.mjs); sitemaps must list
    // canonical 200 URLs only, never redirecting ones.
    { path: '/preschool-english', locales: ['en'], lastModified: CONTENT_UPDATED },
    { path: '/toddler-english', locales: ['en'], lastModified: CONTENT_UPDATED },
    { path: '/about', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/contact', locales: LOCALES, lastModified: CONTENT_UPDATED },
    { path: '/privacy', locales: LOCALES, lastModified: '2026-12-12' },
    { path: '/disclosure', locales: LOCALES, lastModified: CONTENT_UPDATED },
    ...videos.map((video) => ({
      path: `/videos/${video.slug}`,
      locales: LOCALES,
      lastModified: getVideoDate(video),
    })),
  ]

  return pages.flatMap((page) => {
    const hasAlternates = page.locales.length > 1
    const fallbackLocale = page.locales.includes('en') ? 'en' : page.locales[0]
    const languages = hasAlternates
      ? {
          ...Object.fromEntries(
            page.locales.map((item) => [LOCALE_META[item].hreflang, absoluteUrl(localePath(item, page.path))]),
          ),
          'x-default': absoluteUrl(localePath(fallbackLocale, page.path)),
        }
      : undefined

    return page.locales.map((locale) => ({
      url: absoluteUrl(localePath(locale, page.path)),
      ...(page.lastModified ? { lastModified: new Date(page.lastModified) } : {}),
      ...(languages ? { alternates: { languages } } : {}),
    }))
  })
}
