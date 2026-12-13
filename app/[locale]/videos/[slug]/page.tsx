import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Content } from 'v0-cms/react'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { findWordVideo } from '@/lib/content/word-videos'
import { ZH_TRANSCRIPT, zhForLocale } from '@/lib/content/zh-translations'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { format } from '@/lib/i18n/format'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { letterToSlug } from '@/lib/letters'
import { learningResourceNode, pageGraph, videoObjectNode } from '@/lib/seo/schema'
import { WORD_VIDEO_UPLOAD_DATE, b2PosterUrl, b2VideoUrl, getEmbedUrl, getPublishedVideoBySlug, getPublishedVideos, getVideoCopy, getVideoDate, youtubeEmbedUrl } from '@/lib/videos'

export const dynamicParams = false

type VideoPageProps = {
  params: Promise<{ locale: string; slug: string }>
}

/** The transcript is the spoken text of the story, without Markdown syntax. */
function toPlainTranscript(markdown: string) {
  return markdown
    .replace(/[#*_>`]/g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n')
}

export async function generateStaticParams() {
  const videos = await getPublishedVideos()
  return videos.map((video) => ({ slug: video.slug }))
}

export async function generateMetadata({ params }: VideoPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const video = await getPublishedVideoBySlug((await params).slug)
  if (!video) notFound()

  const copy = getVideoCopy(video, locale)
  const { meta } = getDictionary(locale)
  const vars = {
    word: copy.word,
    meaning: copy.meaning ?? '',
    letter: video.data.letter,
    storyTitle: copy.storyTitle,
  }

  return buildPageMetadata({
    locale,
    path: `/videos/${video.slug}`,
    title: format(meta.video.title, vars),
    description: copy.summary ?? format(meta.video.description, vars),
  })
}

export default async function VideoPage({ params }: VideoPageProps) {
  const locale = await resolveLocale(params)
  const video = await getPublishedVideoBySlug((await params).slug)
  if (!video) notFound()

  const dict = getDictionary(locale)
  const { pages, meta, nav, common } = dict
  const { letter, videoUrl, thumbnail } = video.data
  const copy = getVideoCopy(video, locale)
  // YouTube Shorts/watch links embed through the privacy-enhanced player;
  // other allowlisted hosts embed directly. When there is no embeddable
  // platform link, fall back to the B2 video for this word (same file the
  // word page plays) instead of showing "coming soon".
  const embedUrl = youtubeEmbedUrl(videoUrl) ?? getEmbedUrl(videoUrl)
  const wordVideo = findWordVideo(video.data.word)
  const b2Url = b2VideoUrl(wordVideo?.b2File)
  const b2Poster = b2PosterUrl(wordVideo?.b2Poster)
  const thumbnailUrl = thumbnail ?? b2Poster
  const uploadDate = getVideoDate(video)
  const pagePath = `/videos/${video.slug}`
  const vars = { word: copy.word, meaning: copy.meaning ?? '', letter, storyTitle: copy.storyTitle }
  const description = copy.summary ?? format(meta.video.description, vars)
  const transcript = toPlainTranscript(video.body)
  const transcriptZh = zhForLocale(ZH_TRANSCRIPT[video.slug], locale)

  const extraNodes = [
    learningResourceNode({
      locale,
      path: pagePath,
      name: copy.word,
      description,
      learningResourceType: 'Video',
    }),
    ...((embedUrl || b2Url) && thumbnailUrl
      ? [
          videoObjectNode({
            locale,
            path: pagePath,
            name: copy.word,
            description,
            embedUrl: embedUrl ?? undefined,
            contentUrl: b2Url ?? undefined,
            transcript,
            thumbnailUrl,
            uploadDate: uploadDate ?? WORD_VIDEO_UPLOAD_DATE,
          }),
        ]
      : []),
  ]

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <JsonLd
        data={pageGraph({
          locale,
          path: pagePath,
          name: format(meta.video.title, vars),
          description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: nav.letters, path: localePath(locale, '/letters') },
            { name: letter, path: localePath(locale, `/letters/${letterToSlug(letter)}`) },
            { name: copy.word, path: localePath(locale, pagePath) },
          ],
          extraNodes,
        })}
      />

      <nav aria-label={common.breadcrumb} className="text-sm text-muted-foreground">
        <Link
          href={localePath(locale, `/letters/${letterToSlug(letter)}`)}
          className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {format(pages.video.backToLetter, { letter })}
        </Link>
      </nav>

      <header className="mt-8 flex items-center gap-6">
        <span
          aria-hidden="true"
          className="grid size-24 shrink-0 place-items-center rounded-3xl bg-primary text-6xl font-bold text-primary-foreground"
        >
          {letter}
        </span>
        <div>
          <p className="text-sm font-semibold text-accent">{format(pages.video.wordEyebrow, { letter })}</p>
          <h1 className="mt-1 text-4xl font-bold text-balance sm:text-5xl">{copy.word}</h1>
          {copy.meaning && <p className="mt-2 text-lg text-muted-foreground">{copy.meaning}</p>}
          {copy.summary && <p className="mt-3 text-base leading-7 text-muted-foreground text-pretty">{copy.summary}</p>}
        </div>
      </header>

      <section aria-labelledby="word-table-title" className="mt-12">
        <h2 id="word-table-title" className="text-xl font-bold">
          {pages.video.wordTableHeading}
        </h2>
        <div className="mt-4 overflow-x-auto rounded-3xl border border-border bg-card">
          <table className="w-full text-left">
            <thead className="border-b border-border text-sm text-muted-foreground">
              <tr>
                <th scope="col" className="px-5 py-3 font-semibold">
                  {pages.video.wordColumn}
                </th>
                <th scope="col" className="px-5 py-3 font-semibold">
                  {pages.video.letterColumn}
                </th>
                {copy.meaning && (
                  <th scope="col" className="px-5 py-3 font-semibold">
                    {pages.video.meaningColumn}
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-5 py-4 text-lg font-bold">{copy.word}</td>
                <td className="px-5 py-4">{letter}</td>
                {copy.meaning && <td className="px-5 py-4 text-muted-foreground">{copy.meaning}</td>}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="video-title" className="mt-12">
        <h2 id="video-title" className="text-xl font-bold">
          {pages.video.videoHeading}
        </h2>
        <div className="mt-4">
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={format(pages.video.iframeTitle, { word: copy.word })}
              className="aspect-video w-full rounded-3xl border border-border"
              sandbox="allow-scripts allow-same-origin allow-presentation"
              allow="fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : b2Url ? (
            <video
              src={b2Url}
              poster={b2Poster ?? undefined}
              title={format(pages.video.iframeTitle, { word: copy.word })}
              className="mx-auto aspect-[9/16] max-h-[75vh] w-auto max-w-full rounded-3xl border border-border bg-black"
              controls
              playsInline
              preload="metadata"
            />
          ) : (
            <ComingSoon title={pages.video.comingTitle} message={pages.video.comingMessage} />
          )}
        </div>
      </section>

      <section aria-labelledby="transcript-title" className="mt-12">
        <h2 id="transcript-title" className="text-xl font-bold">
          {pages.video.transcriptHeading}
        </h2>
        <p className="mt-4 font-semibold">{copy.storyTitle}</p>
        <Content
          markdown={video.body}
          className="mt-4 space-y-5 rounded-3xl border border-border bg-card p-7 text-xl leading-9 text-foreground"
        />
        {transcriptZh ? (
          <Content
            markdown={transcriptZh}
            className="mt-4 space-y-5 rounded-3xl border border-border bg-card p-7 text-xl leading-9 text-foreground"
          />
        ) : null}
      </section>
    </article>
  )
}
