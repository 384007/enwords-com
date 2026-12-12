import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { WORD_VIDEO_UPLOAD_DATE, b2PosterUrl, b2VideoUrl, getVideoCopy, getPublishedVideos, getVideoDate } from '@/lib/videos'
import { absoluteUrl } from '@/lib/seo/schema'
import { WORD_VIDEO_ENTRIES } from '@/lib/content/word-videos'
import { getDictionary } from '@/lib/i18n'
import { format } from '@/lib/i18n/format'

export const dynamic = 'force-static'

const DIRECT_VIDEO_FILE = /\.(mp4|webm|m3u8|mov)(\?.*)?$/i

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function videoEntry(locale: Locale, path: string, video: Awaited<ReturnType<typeof getPublishedVideos>>[number]) {
  const copy = getVideoCopy(video, locale)
  const title = copy.meaning
    ? `${copy.word}（${copy.meaning}）· ${copy.storyTitle}`
    : `${copy.word} · ${copy.storyTitle}`
  const description = copy.summary ?? copy.storyTitle
  const uploadDate = getVideoDate(video)
  const videoUrl = video.data.videoUrl ?? ''
  const mediaTag = DIRECT_VIDEO_FILE.test(videoUrl)
    ? `      <video:content_loc>${escapeXml(videoUrl)}</video:content_loc>`
    : `      <video:player_loc>${escapeXml(videoUrl)}</video:player_loc>`

  return [
    '  <url>',
    `    <loc>${escapeXml(absoluteUrl(localePath(locale, path)))}</loc>`,
    '    <video:video>',
    `      <video:thumbnail_loc>${escapeXml(video.data.thumbnail ?? '')}</video:thumbnail_loc>`,
    `      <video:title>${escapeXml(title)}</video:title>`,
    `      <video:description>${escapeXml(description)}</video:description>`,
    mediaTag,
    ...(uploadDate ? [`      <video:publication_date>${uploadDate}</video:publication_date>`] : []),
    '    </video:video>',
    '  </url>',
  ].join('\n')
}

/** Only videos with a playable source and a thumbnail are listed; Google requires both. */
export async function GET() {
  const videos = (await getPublishedVideos()).filter((video) => video.data.videoUrl && video.data.thumbnail)

  const entries = videos.flatMap((video) =>
    LOCALES.map((locale) => videoEntry(locale, `/videos/${video.slug}`, video)),
  )

  // Word pages whose video is a real B2 file with a poster (content_loc),
  // or a real public YouTube video with a verified thumbnail (player_loc).
  // B2 entries get both: content_loc is the mp4, player_loc is the word
  // page that embeds the player. Publication date is the day the B2 word
  // videos went live on this site (2026-12-11).
  const wordEntries = WORD_VIDEO_ENTRIES.flatMap((entry) => {
    const b2Url = b2VideoUrl(entry.b2File)
    const posterUrl = b2PosterUrl(entry.b2Poster)
    const hasB2 = Boolean(b2Url && posterUrl)
    const hasYt = Boolean(entry.youtubeId && entry.thumbnailUrl)
    if (!hasB2 && !hasYt) return []
    return LOCALES.map((locale) => {
      const { meta } = getDictionary(locale)
      const word = entry.word.charAt(0).toUpperCase() + entry.word.slice(1)
      const title = `${word} · Letter ${entry.letter}`
      const description = entry.story
        ? entry.story.slice(0, 400)
        : format(meta.word.description, { word, letter: entry.letter })
      const mediaTag = hasB2
        ? `      <video:content_loc>${escapeXml(b2Url as string)}</video:content_loc>\n      <video:player_loc>${escapeXml(absoluteUrl(localePath(locale, `/words/${entry.word}`)))}</video:player_loc>`
        : `      <video:player_loc>${escapeXml(entry.youtubeUrl as string)}</video:player_loc>`
      return [
        '  <url>',
        `    <loc>${escapeXml(absoluteUrl(localePath(locale, `/words/${entry.word}`)))}</loc>`,
        '    <video:video>',
        `      <video:thumbnail_loc>${escapeXml((posterUrl ?? entry.thumbnailUrl) as string)}</video:thumbnail_loc>`,
        `      <video:title>${escapeXml(title)}</video:title>`,
        `      <video:description>${escapeXml(description)}</video:description>`,
        mediaTag,
        `      <video:publication_date>${WORD_VIDEO_UPLOAD_DATE}</video:publication_date>`,
        '    </video:video>',
        '  </url>',
      ].join('\n')
    })
  })

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ...entries,
    ...wordEntries,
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
