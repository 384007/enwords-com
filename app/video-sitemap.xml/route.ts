import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { getVideoCopy, getPublishedVideos, getVideoDate } from '@/lib/videos'
import { absoluteUrl } from '@/lib/seo/schema'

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

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
    ...entries,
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
