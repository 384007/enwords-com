import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { preconnect } from 'react-dom'
import { Content } from 'v0-cms/react'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { WordComments } from '@/components/word-comments'
import { WordVideoPlayer } from '@/components/word-video-player'
import { isCommentsEnabled } from '@/lib/features'
import { findLetterWord } from '@/lib/content/letter-words'
import { findPlayWord } from '@/lib/content/play-words'
import { ZH_EXAMPLE, ZH_TRANSCRIPT, zhForLocale } from '@/lib/content/zh-translations'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { format } from '@/lib/i18n/format'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { letterToSlug } from '@/lib/letters'
import { learningResourceNode, pageGraph, videoObjectNode } from '@/lib/seo/schema'
import { videoPosterAlt } from '@/lib/seo/image'
import { getPublishedVideoBySlug, getPublishedVideos, getVideoCopy, resolveCmsVideoMedia } from '@/lib/videos'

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

  const media = resolveCmsVideoMedia(video, locale)
  const { copy } = media
  const { meta } = getDictionary(locale)
  const vars = {
    word: copy.word,
    meaning: copy.meaning ?? '',
    letter: video.data.letter,
    storyTitle: copy.storyTitle,
  }
  const hasPlayableVideo = Boolean((media.contentUrl || media.playerEmbedUrl) && media.thumbnailUrl)
  const videoSrcUrl = media.playerEmbedUrl ?? media.contentUrl
  const posterAlt = videoPosterAlt({ word: copy.word, meaning: copy.meaning, locale })

  return buildPageMetadata({
    locale,
    path: `/videos/${video.slug}`,
    title: format(meta.video.title, vars),
    description: copy.summary ?? format(meta.video.description, vars),
    ...(hasPlayableVideo && media.thumbnailUrl
      ? {
          ogType: 'video.other',
          ogImage: {
            url: media.thumbnailUrl,
            ...(media.posterWidth && media.posterHeight
              ? { width: media.posterWidth, height: media.posterHeight }
              : {}),
            alt: posterAlt,
          },
          ...(videoSrcUrl
            ? {
                ogVideo: {
                  url: videoSrcUrl,
                  secureUrl: videoSrcUrl,
                  type: media.playerEmbedUrl ? 'text/html' : (media.encodingFormat ?? 'video/mp4'),
                  ...(media.width && media.height ? { width: media.width, height: media.height } : {}),
                },
              }
            : {}),
        }
      : {}),
  })
}

export default async function VideoPage({ params }: VideoPageProps) {
  const locale = await resolveLocale(params)
  const video = await getPublishedVideoBySlug((await params).slug)
  if (!video) notFound()

  const dict = getDictionary(locale)
  const { pages, meta, nav, common } = dict
  const { letter } = video.data
  const t = (text: string) => (locale === 'zh-hant' ? toTraditional(text) : text)
  const media = resolveCmsVideoMedia(video, locale)
  const { copy, wordVideo, embedUrl, b2Url, b2Poster, thumbnailUrl } = media
  if (b2Url) {
    preconnect('https://videos.enwords.com', { crossOrigin: 'anonymous' })
  }
  const wordRow = findLetterWord(video.data.word)
  const playWord = findPlayWord(video.data.word)
  const exampleZh = zhForLocale(ZH_EXAMPLE[video.data.word], locale)
  const pagePath = `/videos/${video.slug}`
  const vars = { word: copy.word, meaning: copy.meaning ?? '', letter, storyTitle: copy.storyTitle }
  const description = copy.summary ?? format(meta.video.description, vars)
  const transcriptEn = toPlainTranscript(video.body)
  const transcriptZh = zhForLocale(ZH_TRANSCRIPT[video.slug], locale)
  const fullTranscript =
    locale === 'en'
      ? transcriptEn
      : [locale === 'zh-hant' ? toTraditional(transcriptEn) : transcriptEn, transcriptZh].filter(Boolean).join('\n\n')
  const hasPlayableVideo = Boolean((media.contentUrl || media.playerEmbedUrl) && thumbnailUrl)

  const extraNodes = [
    learningResourceNode({
      locale,
      path: pagePath,
      name: copy.word,
      description,
      learningResourceType: 'Video',
    }),
    ...(hasPlayableVideo
      ? [
          videoObjectNode({
            locale,
            path: pagePath,
            name: media.videoName,
            description,
            embedUrl: media.playerEmbedUrl,
            contentUrl: media.contentUrl,
            encodingFormat: media.encodingFormat,
            width: media.width,
            height: media.height,
            transcript: fullTranscript,
            thumbnailUrl: thumbnailUrl as string,
            uploadDate: media.uploadDate,
            duration: media.durationIso,
            isFamilyFriendly: true,
          }),
        ]
      : []),
  ]

  const chipClass =
    'inline-block rounded-full border border-border px-4 py-2 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

  return (
    <article data-watch-page="true" className="mx-auto max-w-6xl px-4 py-2 sm:px-8 sm:py-3 2xl:max-w-[76vw]">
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

      <nav
        aria-label={common.breadcrumb}
        className="flex flex-nowrap items-center gap-x-4 overflow-x-auto whitespace-nowrap text-xs text-muted-foreground sm:text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <Link
          href={localePath(locale)}
          className="shrink-0 rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {locale === 'en' ? 'EnWords' : nav.home}
        </Link>
        <Link
          href={localePath(locale, `/letters/${letterToSlug(letter)}`)}
          className="shrink-0 rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {format(pages.video.backToLetter, { letter })}
        </Link>
        <Link
          href={localePath(locale, '/videos')}
          className="shrink-0 rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {locale === 'en' ? 'All videos' : t('全部视频')}
        </Link>
      </nav>

      <div className="mt-1.5 grid grid-cols-1 gap-y-2 sm:mt-2 sm:gap-y-3 lg:mt-4 lg:grid-cols-[clamp(220px,calc((100svh-var(--watch-chrome,247px))*9/16),360px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:gap-y-5">
        <header className="min-w-0 lg:col-start-2 lg:row-start-1">
          <p className="truncate text-xs font-semibold text-accent sm:text-sm">
            {format(pages.video.wordEyebrow, { letter })}
            {wordRow?.ipa ? ` · ${wordRow.ipa}` : ''}
          </p>
          <div className="mt-0.5 flex min-w-0 items-baseline gap-x-3 lg:flex-wrap lg:gap-y-1">
            <h1 className="min-w-0 max-w-full shrink-0 truncate text-2xl font-bold leading-tight sm:text-4xl lg:whitespace-normal lg:text-5xl">
              {copy.word}
            </h1>
            {copy.meaning && (
              <p className="min-w-0 flex-1 truncate text-base font-medium text-muted-foreground sm:text-lg lg:flex-none lg:whitespace-normal lg:text-xl">
                {copy.meaning}
              </p>
            )}
          </div>
        </header>

        <section
          aria-labelledby="video-title"
          className="min-w-0 lg:col-start-1 lg:row-start-1 lg:row-span-2"
        >
          <h2 id="video-title" className="sr-only">
            {pages.video.videoHeading}
          </h2>
          {b2Url ? (
            <WordVideoPlayer
              variant="watch"
              eager
              src={b2Url}
              lowResSrc={media.b2Url720 ?? undefined}
              defaultQuality={media.preferredQuality}
              poster={b2Poster ?? undefined}
              width={media.width ?? 720}
              height={media.height ?? 1280}
              title={format(pages.video.iframeTitle, { word: copy.word })}
              playLabel={locale === 'en' ? `Play ${copy.word} video` : t(`播放 ${copy.word} 视频`)}
              replayLabel={locale === 'en' ? `Replay ${copy.word} video` : t(`重播 ${copy.word} 视频`)}
            />
          ) : embedUrl ? (
            <div className="mx-auto aspect-[9/16] w-[min(100%,max(220px,calc((100svh-var(--watch-chrome,247px))*9/16)),420px)] overflow-hidden rounded-3xl border border-border bg-card">
              <iframe
                src={embedUrl}
                title={format(pages.video.iframeTitle, { word: copy.word })}
                className="block h-full w-full border-0"
                sandbox="allow-scripts allow-same-origin allow-presentation"
                allow="fullscreen; picture-in-picture"
                allowFullScreen
                loading="eager"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <ComingSoon title={pages.video.comingTitle} message={pages.video.comingMessage} />
          )}
          {hasPlayableVideo && (
            <p className="mt-3 text-sm text-muted-foreground">
              {locale === 'en'
                ? 'Free short ABC video for ages 2–6 · no ads, no sign-up · AI-assisted.'
                : t('免费 ABC 短视频（2–6 岁 · 无广告免注册 · AI 辅助生成）。')}
            </p>
          )}
        </section>

        <section
          aria-labelledby="word-table-title"
          className="mt-6 min-w-0 lg:col-start-2 lg:row-start-2 lg:mt-0"
        >
          {copy.summary && (
            <p className="mb-5 text-base leading-7 text-muted-foreground text-pretty lg:text-lg lg:leading-8">
              {copy.summary}
            </p>
          )}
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
                  {wordRow?.ipa && (
                    <th scope="col" className="px-5 py-3 font-semibold">
                      {locale === 'en' ? 'Phonetic' : t('音标')}
                    </th>
                  )}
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
                  {wordRow?.ipa && <td className="px-5 py-4 whitespace-nowrap">{wordRow.ipa}</td>}
                  {copy.meaning && <td className="px-5 py-4 text-muted-foreground">{copy.meaning}</td>}
                </tr>
              </tbody>
            </table>
          </div>
          {wordRow?.example ? (
            <div className="mt-4 rounded-3xl border border-border bg-card p-5">
              <p className="text-sm font-semibold text-muted-foreground">{locale === 'en' ? 'Example sentence' : t('例句')}</p>
              <p className="mt-1 text-lg font-semibold">{wordRow.example}</p>
              {exampleZh ? <p className="mt-1 text-muted-foreground">{exampleZh}</p> : null}
            </div>
          ) : null}
        </section>
      </div>

      <section aria-labelledby="transcript-title" className="mt-12">
        <h2 id="transcript-title" className="text-xl font-bold">
          {pages.video.transcriptHeading}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {locale === 'en'
            ? 'Read-along lines for the story video above — repeat line by line together.'
            : t('以下为小故事跟读台词，家长可以和孩子一句一句指着念。')}
        </p>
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

      {isCommentsEnabled() && wordVideo ? (
        <WordComments word={wordVideo.word} displayWord={copy.word} locale={locale} />
      ) : null}

      <nav aria-labelledby="video-keep-title" className="mt-12 border-t border-border pt-8">
        <h2 id="video-keep-title" className="text-xl font-bold">
          {locale === 'en' ? 'Keep learning on EnWords' : t('继续学习')}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {wordVideo ? (
            <li>
              <Link href={localePath(locale, `/words/${wordVideo.word}`)} className={chipClass}>
                {locale === 'en' ? `"${copy.word}" word & story page` : t(`查看 ${copy.word} 单词与故事页`)}
              </Link>
            </li>
          ) : null}
          {playWord ? (
            <li>
              <Link href={localePath(locale, `/play/${playWord.slug}`)} className={chipClass}>
                🎮 {locale === 'en' ? `Play "${copy.word}" word game` : t(`玩 ${copy.word} 单词小游戏`)}
              </Link>
            </li>
          ) : null}
          <li>
            <Link href={localePath(locale, `/letters/${letterToSlug(letter)}`)} className={chipClass}>
              {format(pages.video.backToLetter, { letter }).replace(/^←\s*/, '')}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/words')} className={chipClass}>
              {locale === 'en' ? 'All word videos' : t('单词总表')}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/videos')} className={chipClass}>
              {locale === 'en' ? 'All videos' : t('全部视频')}
            </Link>
          </li>
        </ul>
      </nav>
    </article>
  )
}
