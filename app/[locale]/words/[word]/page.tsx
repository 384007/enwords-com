import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { localizeBedtimeStoryText, storiesForWord } from '@/lib/content/bedtime-stories'
import { meaningForWord } from '@/lib/content/letter-words'
import { WORD_VIDEO_SLUGS, findWordVideo } from '@/lib/content/word-videos'
import { findPlayWord } from '@/lib/content/play-words'
import wordImages from '@/lib/content/word-images.json'
import { ZH_STORY, zhForLocale } from '@/lib/content/zh-translations'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath } from '@/lib/i18n/config'
import { format } from '@/lib/i18n/format'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { learningResourceNode, pageGraph, videoObjectNode } from '@/lib/seo/schema'
import { WORD_VIDEO_UPLOAD_DATE, b2PosterUrl, b2VideoUrl, getPublishedVideoBySlug, youtubeEmbedUrl } from '@/lib/videos'

export const dynamicParams = false

type WordPageProps = {
  params: Promise<{ locale: string; word: string }>
}

export function generateStaticParams() {
  return WORD_VIDEO_SLUGS.map((word) => ({ word }))
}

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

function localizeText(text: string | null, locale: string) {
  if (!text || locale !== 'zh-hant') return text
  return toTraditional(text)
}

async function loadWord(params: WordPageProps['params']) {
  const locale = await resolveLocale(params)
  const { word } = await params
  const entry = findWordVideo(word)
  if (!entry) notFound()
  return { locale, entry }
}

export async function generateMetadata({ params }: WordPageProps): Promise<Metadata> {
  const { locale, entry } = await loadWord(params)
  const { meta } = getDictionary(locale)
  const rawMeaning = entry.meaning ?? meaningForWord(entry.word)
  const meaning = localizeText(rawMeaning, locale)
  const vars = { word: capitalize(entry.word), meaning: meaning ?? '', letter: entry.letter }
  const title = meaning ? format(meta.word.title, vars) : format(meta.word.titleNoMeaning, vars)

  return buildPageMetadata({
    locale,
    path: `/words/${entry.word}`,
    title,
    description: format(meta.word.description, vars),
  })
}

export default async function WordPage({ params }: WordPageProps) {
  const { locale, entry } = await loadWord(params)
  const dict = getDictionary(locale)
  const { pages, meta, nav, common } = dict
  const rawMeaning = entry.meaning ?? meaningForWord(entry.word)
  const meaning = localizeText(rawMeaning, locale)
  const story = localizeText(entry.story, locale)
  const displayWord = capitalize(entry.word)
  const vars = { word: displayWord, meaning: meaning ?? '', letter: entry.letter }
  const title = meaning ? format(meta.word.title, vars) : format(meta.word.titleNoMeaning, vars)
  const description = format(meta.word.description, vars)
  const b2Url = b2VideoUrl(entry.b2File)
  const posterUrl = b2PosterUrl(entry.b2Poster)
  const embedUrl = youtubeEmbedUrl(entry.youtubeUrl ?? undefined)
  const pagePath = `/words/${entry.word}`
  const storyParas = story ? story.split(/\n\s*\n/).filter(Boolean) : []
  const firstParagraph = storyParas[0] ?? ''
  const storyZh = zhForLocale(ZH_STORY[entry.word], locale)
  const storyZhParas = storyZh ? storyZh.split(/\n\s*\n/).filter(Boolean) : []
  const watchLinks = [
    entry.youtubeUrl ? { label: 'YouTube', url: entry.youtubeUrl } : null,
    entry.instagramUrl ? { label: 'Instagram', url: entry.instagramUrl } : null,
    entry.tiktokUrl ? { label: 'TikTok', url: entry.tiktokUrl } : null,
  ].filter((link): link is { label: string; url: string } => link !== null)
  const cmsVideo = await getPublishedVideoBySlug(`${entry.letter.toLowerCase()}-${entry.word}`)
  const relatedStories = CHINESE_LOCALES.includes(locale) ? storiesForWord(entry.word) : []

  return (
    <article className="mx-auto max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
      <JsonLd
        data={pageGraph({
          locale,
          path: pagePath,
          name: title,
          description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: nav.words, path: localePath(locale, '/words') },
            { name: displayWord, path: localePath(locale, pagePath) },
          ],
          extraNodes: [
            learningResourceNode({
              locale,
              path: pagePath,
              name: displayWord,
              description,
              learningResourceType: 'Video',
            }),
            ...(b2Url && posterUrl
              ? [
                  videoObjectNode({
                    locale,
                    path: pagePath,
                    name: locale === 'en' ? displayWord : meaning ? `${displayWord}（${meaning}）` : displayWord,
                    description,
                    contentUrl: b2Url,
                    transcript: firstParagraph,
                    thumbnailUrl: posterUrl,
                    uploadDate: WORD_VIDEO_UPLOAD_DATE,
                    idSuffix: `-${entry.word}`,
                  }),
                ]
              : []),
          ],
        })}
      />

      <nav aria-label={common.breadcrumb} className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground">
        <Link
          href={localePath(locale, '/words')}
          className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {pages.word.backToWords}
        </Link>
        <Link
          href={localePath(locale, `/letters/${entry.letter.toLowerCase()}`)}
          className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {format(pages.word.backToLetter, { letter: entry.letter })}
        </Link>
      </nav>

      <header className="mt-8 flex items-center gap-6">
        {(wordImages as Record<string, string>)[entry.word] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={(wordImages as Record<string, string>)[entry.word]}
            alt={displayWord}
            width={512}
            height={512}
            className="size-24 shrink-0 object-contain sm:size-32"
          />
        ) : (
          <span
            aria-hidden="true"
            className="grid size-24 shrink-0 place-items-center rounded-3xl bg-primary text-6xl font-bold text-primary-foreground sm:size-32 sm:text-7xl"
          >
            {findPlayWord(entry.word)?.emoji ?? entry.letter}
          </span>
        )}
        <div>
          <p className="text-sm font-semibold text-accent">
            {pages.word.eyebrow} · {entry.letter}
          </p>
          <h1 className="mt-1 text-4xl font-bold text-balance sm:text-5xl">{displayWord}</h1>
          {meaning && <p className="mt-2 text-lg text-muted-foreground">{meaning}</p>}
        </div>
      </header>

      <section aria-labelledby="word-video-title" className="mt-12">
        <h2 id="word-video-title" className="text-xl font-bold">
          {pages.word.videoHeading}
        </h2>
        <div className="mt-4">
          {b2Url ? (
            <video
              src={b2Url}
              poster={posterUrl ?? undefined}
              title={format(pages.video.iframeTitle, { word: displayWord })}
              className="mx-auto aspect-[9/16] max-h-[75vh] w-auto max-w-full rounded-3xl border border-border bg-black"
              controls
              playsInline
              preload="metadata"
            />
          ) : embedUrl ? (
            <iframe
              src={embedUrl}
              title={format(pages.video.iframeTitle, { word: displayWord })}
              className="aspect-video w-full rounded-3xl border border-border"
              sandbox="allow-scripts allow-same-origin allow-presentation"
              allow="fullscreen; picture-in-picture"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : null}
        </div>
        <div className="mt-4">
          <h3 className="text-base font-semibold">{pages.word.watchHeading}</h3>
          <ul className="mt-3 flex flex-col gap-2">
            {watchLinks.map((link) => (
              <li key={link.label}>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block rounded-xl border border-border px-4 py-2 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {link.label} ↗
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6">
          <Link
            href={localePath(locale, `/play/${entry.word}`)}
            className="inline-block rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground transition hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            🎮 {locale === 'en' ? `Play the "${displayWord}" listen-and-tap game` : locale === 'zh-hant' ? `玩 ${displayWord} 聽音點選小遊戲` : `玩 ${displayWord} 听音点选小游戏`}
          </Link>
        </p>
        {cmsVideo ? (
          <p className="mt-6">
            <Link
              href={localePath(locale, `/videos/${cmsVideo.slug}`)}
              className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {pages.word.cmsVideoLink} →
            </Link>
          </p>
        ) : null}
      </section>

      <section aria-labelledby="word-story-title" className="mt-12">
        <h2 id="word-story-title" className="text-xl font-bold">
          {pages.word.storyHeading}
        </h2>
        {storyParas.length > 0 ? (
          <div className="mt-4 space-y-5 rounded-3xl border border-border bg-card p-7 text-xl leading-9 text-foreground">
            {storyParas.map((para) => (
              <p key={para.slice(0, 32)}>{para}</p>
            ))}
            {storyZhParas.length > 0 ? (
              <>
                <hr className="border-border" />
                {storyZhParas.map((para, i) => (
                  <p key={`zh-${i}`}>{para}</p>
                ))}
              </>
            ) : null}
          </div>
        ) : (
          <p className="mt-4 leading-7 text-muted-foreground">{pages.word.noStory}</p>
        )}
      </section>

      {relatedStories.length > 0 ? (
        <section aria-labelledby="word-stories-title" className="mt-12">
          <h2 id="word-stories-title" className="text-xl font-bold">
            {locale === 'zh-hant'
              ? `睡前推理故事裡學 ${displayWord}`
              : `睡前推理故事里学 ${displayWord}`}
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {relatedStories.map((s) => (
              <li key={s.slug}>
                <Link
                  href={localePath(locale, `/stories/${s.slug}`)}
                  className="block rounded-2xl border border-border bg-card px-5 py-4 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {localizeBedtimeStoryText(s.title, locale)} →
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </article>
  )
}
