import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import {
  getPublishedVideos,
  resolveCmsVideoMedia,
  resolveWordVideoMedia,
  resolveWordVideoTitle,
  wordVideoSitemapDescription,
} from '@/lib/videos'
import { absoluteUrl } from '@/lib/seo/schema'
import { WORD_VIDEO_ENTRIES } from '@/lib/content/word-videos'

export const dynamic = 'force-static'

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

type VideoSitemapItem = {
  loc: string
  thumbnailUrl: string
  title: string
  description: string
  contentUrl?: string
  playerEmbedUrl?: string
  durationSec?: number
  publicationDate: string
}

function renderVideoUrl({
  loc,
  thumbnailUrl,
  title,
  description,
  contentUrl,
  playerEmbedUrl,
  durationSec,
  publicationDate,
}: VideoSitemapItem) {
  const safePlayerLoc = playerEmbedUrl && playerEmbedUrl !== loc ? playerEmbedUrl : undefined
  if (!contentUrl && !safePlayerLoc) return null

  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    '    <video:video>',
    `      <video:thumbnail_loc>${escapeXml(thumbnailUrl)}</video:thumbnail_loc>`,
    `      <video:title>${escapeXml(title)}</video:title>`,
    `      <video:description>${escapeXml(description)}</video:description>`,
    ...(contentUrl ? [`      <video:content_loc>${escapeXml(contentUrl)}</video:content_loc>`] : []),
    ...(safePlayerLoc ? [`      <video:player_loc>${escapeXml(safePlayerLoc)}</video:player_loc>`] : []),
    ...(typeof durationSec === 'number' && durationSec > 0
      ? [`      <video:duration>${Math.round(durationSec)}</video:duration>`]
      : []),
    `      <video:publication_date>${publicationDate}</video:publication_date>`,
    '      <video:family_friendly>yes</video:family_friendly>',
    '      <video:requires_subscription>no</video:requires_subscription>',
    '    </video:video>',
    '  </url>',
  ].join('\n')
}

/** Only videos with a playable source and a thumbnail are listed; Google requires both. */
export async function GET() {
  const videos = await getPublishedVideos()
  const seenContentUrlsByLocale = new Set<string>()

  // Word pages take priority as the canonical watch page for each mp4:
  // all three locales are preserved, and each (locale, contentUrl) pair is
  // registered so duplicate CMS entries sharing the same mp4 are skipped.
  // B2 entries use content_loc only (the mp4). player_loc must not equal
  // the page <loc> — Google flagged all 1,419 entries for that
  // (GSC 2026-12-13). Publication date & duration come from real B2 batch
  // records and probed MP4 headers.
  const wordEntries = WORD_VIDEO_ENTRIES.flatMap((entry) => {
    const media = resolveWordVideoMedia(entry)
    if ((!media.hasB2 && !media.hasYt) || !media.thumbnailUrl) return []
    return LOCALES.flatMap((locale) => {
      if (media.contentUrl) {
        const key = `${locale}:${media.contentUrl}`
        if (seenContentUrlsByLocale.has(key)) return []
        seenContentUrlsByLocale.add(key)
      }
      const title = resolveWordVideoTitle(entry, locale)
      const description = wordVideoSitemapDescription(entry, locale)
      const node = renderVideoUrl({
        loc: absoluteUrl(localePath(locale, `/words/${entry.word}`)),
        thumbnailUrl: media.thumbnailUrl as string,
        title,
        description,
        contentUrl: media.contentUrl,
        playerEmbedUrl: media.playerEmbedUrl,
        durationSec: media.durationSec,
        publicationDate: media.uploadDate,
      })
      return node ? [node] : []
    })
  })

  // Keep independent CMS videos whose contentUrl does not collide with any word page mp4.
  const cmsEntries = videos.flatMap((video) =>
    LOCALES.flatMap((locale) => {
      const media = resolveCmsVideoMedia(video, locale)
      if ((!media.contentUrl && !media.playerEmbedUrl) || !media.thumbnailUrl) return []
      if (media.contentUrl) {
        const key = `${locale}:${media.contentUrl}`
        if (seenContentUrlsByLocale.has(key)) return []
        seenContentUrlsByLocale.add(key)
      }
      const node = renderVideoUrl({
        loc: absoluteUrl(localePath(locale, `/videos/${video.slug}`)),
        thumbnailUrl: media.thumbnailUrl,
        title: media.videoName,
        description: media.description,
        contentUrl: media.contentUrl,
        playerEmbedUrl: media.playerEmbedUrl,
        durationSec: media.durationSec,
        publicationDate: media.uploadDate,
      })
      return node ? [node] : []
    }),
  )

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ...wordEntries,
    ...cmsEntries,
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
