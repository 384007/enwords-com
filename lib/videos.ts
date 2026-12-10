import { cache } from 'react'
import { cms } from '@/lib/cms'
import type { Locale } from '@/lib/i18n/config'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS, type Letter } from '@/lib/letters'

const ALLOWED_EMBED_HOSTS = new Set([
  'www.youtube-nocookie.com',
  'www.youtube.com',
  'player.vimeo.com',
])

export type VideoEntry = Awaited<ReturnType<typeof getPublishedVideos>>[number]

export const getPublishedVideos = cache(async () => {
  const entries = await cms.getEntries('videos')
  return entries
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => LETTERS.indexOf(a.data.letter) - LETTERS.indexOf(b.data.letter))
})

export async function getFeaturedVideos(limit: number) {
  const videos = await getPublishedVideos()
  return videos.filter((video) => video.data.featured).slice(0, limit)
}

export async function getVideosByLetter(letter: Letter) {
  const videos = await getPublishedVideos()
  return videos.filter((video) => video.data.letter === letter)
}

export const getPublishedVideoBySlug = cache(async (slug: string) => {
  const entry = await cms.getEntry('videos', slug)
  return entry?.data.status === 'published' ? entry : null
})

/**
 * Chinese fields are stored in Simplified Chinese. Traditional pages convert them,
 * English pages only show the English summary, so no Chinese text leaks into English.
 */
export function getVideoCopy(video: VideoEntry, locale: Locale) {
  const { word, storyTitle, meaning, description, summaryEn } = video.data

  if (locale === 'en') {
    return { word, storyTitle, meaning: null, summary: summaryEn ?? null }
  }

  const localize = locale === 'zh-hant' ? toTraditional : (text: string) => text
  return {
    word,
    storyTitle,
    meaning: localize(meaning),
    summary: description ? localize(description) : null,
  }
}

/** The frontmatter date is the video's real publication date; undefined when the entry has none. */
export function getVideoDate(video: VideoEntry) {
  const { date } = video.data
  if (!date) return undefined
  return String(date).slice(0, 10)
}

/** Only allowlisted https video embed hosts are embedded; anything else falls back to the placeholder. */
export function getEmbedUrl(videoUrl: string | undefined) {
  if (!videoUrl) return null
  try {
    const url = new URL(videoUrl)
    if (url.protocol !== 'https:') return null
    if (!ALLOWED_EMBED_HOSTS.has(url.hostname)) return null
    return url.toString()
  } catch {
    return null
  }
}

/** Extract a YouTube video id from a Shorts / watch / youtu.be URL, or null. */
export function youtubeIdFromUrl(videoUrl: string | undefined): string | null {
  if (!videoUrl) return null
  try {
    const url = new URL(videoUrl)
    const host = url.hostname.replace(/^www\./, '')
    if (host === 'youtube.com' && url.pathname.startsWith('/shorts/')) {
      return url.pathname.split('/')[2] || null
    }
    if (host === 'youtube.com' && url.pathname === '/watch') {
      return url.searchParams.get('v')
    }
    if (host === 'youtu.be') return url.pathname.slice(1) || null
    return null
  } catch {
    return null
  }
}

/** Privacy-enhanced embed URL for a public YouTube video, or null when the URL
 *  is not a YouTube watch/Shorts link. The id comes from a real posted link. */
export function youtubeEmbedUrl(videoUrl: string | undefined): string | null {
  const id = youtubeIdFromUrl(videoUrl)
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null
}

/** Canonical YouTube thumbnail URL for a video id. Only use after a HEAD
 *  request confirmed it returns 200; never guess ids. */
export function youtubeThumbnailUrl(videoId: string): string {
  return `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`
}
