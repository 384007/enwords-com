import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { preconnect } from 'react-dom'
import { JsonLd } from '@/components/json-ld'
import { WordComments } from '@/components/word-comments'
import { WordSpeakPractice } from '@/components/word-speak-practice'
import { WordVideoPlayer } from '@/components/word-video-player'
import { isCommentsEnabled } from '@/lib/features'
import { localizeBedtimeStoryText, storiesForWord } from '@/lib/content/bedtime-stories'
import { findLetterWord } from '@/lib/content/letter-words'
import { WORD_VIDEO_SLUGS, findWordVideo, wordVideosByLetter } from '@/lib/content/word-videos'
import { findPlayWord } from '@/lib/content/play-words'
import { QUALIFYING_THEMES, themeLabel } from '@/lib/content/word-themes'
import wordImages from '@/lib/content/word-images.json'
import { ZH_EXAMPLE, ZH_STORY, zhForLocale } from '@/lib/content/zh-translations'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath } from '@/lib/i18n/config'
import { format } from '@/lib/i18n/format'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { absoluteUrl, imageObjectNode, learningResourceNode, pageGraph, videoObjectNode } from '@/lib/seo/schema'
import { videoPosterAlt, wordImageAlt } from '@/lib/seo/image'
import {
  cleanVideoTranscript,
  getPublishedVideoBySlug,
  resolveWordVideoMedia,
  resolveWordVideoMeta,
  resolveWordVideoTitle,
  resolveWordVideoTranscript,
  wordVideoSitemapDescription,
} from '@/lib/videos'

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

function neighborWords(letter: string, currentWord: string, limit = 6) {
  const list = wordVideosByLetter(letter)
  if (list.length <= 1) return []
  const idx = list.findIndex((item) => item.word === currentWord)
  const ordered = idx >= 0 ? [...list.slice(idx + 1), ...list.slice(0, idx)] : list
  return ordered.filter((item) => item.word !== currentWord).slice(0, limit)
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
  const { displayWord, meaning, title, description } = resolveWordVideoMeta(entry, locale)
  const media = resolveWordVideoMedia(entry)
  if (media.b2Url) {
    preconnect('https://videos.enwords.com', { crossOrigin: 'anonymous' })
  }
  const hasVideo = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)
  const posterImage = media.posterUrl ?? media.thumbnailUrl
  const videoSrcUrl = media.contentUrl ?? media.playerEmbedUrl
  const posterAlt = videoPosterAlt({ word: displayWord, meaning, locale })

  return buildPageMetadata({
    locale,
    path: `/words/${entry.word}`,
    title,
    description,
    ...(hasVideo && posterImage
      ? {
          ogType: 'video.other',
          ogImage: {
            url: posterImage,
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
                  ...(media.encodingFormat
                    ? { type: media.encodingFormat }
                    : media.playerEmbedUrl
                      ? { type: 'text/html' }
                      : {}),
                  ...(media.width && media.height ? { width: media.width, height: media.height } : {}),
                },
              }
            : {}),
        }
      : {}),
  })
}

export default async function WordPage({ params }: WordPageProps) {
  const { locale, entry } = await loadWord(params)
  const dict = getDictionary(locale)
  const { pages, nav, common } = dict
  const t = (text: string) => (locale === 'zh-hant' ? toTraditional(text) : text)
  const { displayWord, meaning, title, description } = resolveWordVideoMeta(entry, locale)
  const media = resolveWordVideoMedia(entry)
  if (media.b2Url) {
    preconnect('https://videos.enwords.com', { crossOrigin: 'anonymous' })
  }
  const wordRow = findLetterWord(entry.word)
  const playWord = findPlayWord(entry.word)
  const ipa = wordRow?.ipa ?? playWord?.ipa ?? null
  const exampleEn = wordRow?.example ?? playWord?.exampleEn ?? null
  const exampleZh = zhForLocale(ZH_EXAMPLE[entry.word], locale)
  const phonics = playWord?.phonics ?? null
  const rhymes = playWord?.rhymes ?? []
  const theme =
    wordRow?.theme && (QUALIFYING_THEMES as readonly string[]).includes(wordRow.theme)
      ? wordRow.theme
      : null

  const cleanedEnglishStory = cleanVideoTranscript(entry.story)
  const story = localizeText(cleanedEnglishStory, locale)
  const pagePath = `/words/${entry.word}`
  const storyParas = story ? story.split(/\n\s*\n/).filter(Boolean) : []
  const storyZh = zhForLocale(ZH_STORY[entry.word], locale)
  const storyZhParas = storyZh ? cleanVideoTranscript(storyZh).split(/\n\s*\n/).filter(Boolean) : []
  const watchLinks = [
    entry.youtubeUrl ? { label: 'YouTube', url: entry.youtubeUrl } : null,
    entry.instagramUrl ? { label: 'Instagram', url: entry.instagramUrl } : null,
    entry.tiktokUrl ? { label: 'TikTok', url: entry.tiktokUrl } : null,
  ].filter((link): link is { label: string; url: string } => link !== null)
  const cmsVideo = await getPublishedVideoBySlug(`${entry.letter.toLowerCase()}-${entry.word}`)
  const relatedStories = CHINESE_LOCALES.includes(locale) ? storiesForWord(entry.word) : []
  const siblingWords = neighborWords(entry.letter, entry.word)
  const hasVideoNode = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)
  const wordImgPath = (wordImages as Record<string, string>)[entry.word] ?? null
  const posterImage = media.posterUrl ?? media.thumbnailUrl
  const primaryImageUrl = wordImgPath ? absoluteUrl(wordImgPath) : posterImage
  const wordImgAlt = wordImageAlt({ word: displayWord, meaning, locale, context: 'word' })
  const posterAlt = videoPosterAlt({ word: displayWord, meaning, locale })
  const videoTitle = resolveWordVideoTitle(entry, locale)
  const videoDescription = wordVideoSitemapDescription(entry, locale)
  const videoTranscript = resolveWordVideoTranscript(entry, locale)

  const summaryLine =
    locale === 'en'
      ? `"${displayWord}"${ipa ? ` (${ipa})` : ''} is a letter ${entry.letter} English word for ages 2–6.${exampleEn ? ` Example: "${exampleEn}"` : ''} Watch the free short ABC story video below, read along with the transcript, or practise in the listening game.`
      : t(
          `「${displayWord}」${ipa ? `（${ipa}）` : ''}是字母 ${entry.letter} 的幼儿英语启蒙单词${meaning ? `，中文意思是「${meaning}」` : ''}，适合 2–6 岁家庭共学。${exampleEn ? `例句：「${exampleEn}」${exampleZh ? `（${exampleZh}）` : ''}` : ''}可在下方免费观看单词短视频、跟读文字稿或进入听音小游戏。`,
        )

  const chipClass =
    'inline-block rounded-full border border-border px-4 py-2 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

  return (
    <article data-watch-page="true" className="mx-auto max-w-6xl px-4 py-2 sm:px-8 sm:py-3 2xl:max-w-[76vw]">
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
            ...(hasVideoNode
              ? [
                  videoObjectNode({
                    locale,
                    path: pagePath,
                    name: videoTitle,
                    description: videoDescription,
                    contentUrl: media.contentUrl,
                    embedUrl: media.playerEmbedUrl,
                    encodingFormat: media.encodingFormat,
                    width: media.width,
                    height: media.height,
                    transcript: videoTranscript,
                    thumbnailUrl: media.thumbnailUrl as string,
                    uploadDate: media.uploadDate,
                    duration: media.durationIso,
                    isFamilyFriendly: true,
                    seekAction: Boolean(media.b2Url),
                    idSuffix: `-${entry.word}`,
                  }),
                ]
              : []),
            ...(primaryImageUrl
              ? [
                  imageObjectNode({
                    locale,
                    path: pagePath,
                    contentUrl: primaryImageUrl,
                    name: title,
                    caption: wordImgPath ? wordImgAlt : posterAlt,
                    ...(wordImgPath
                      ? { width: 512, height: 512 }
                      : media.posterWidth && media.posterHeight
                        ? { width: media.posterWidth, height: media.posterHeight }
                        : {}),
                    idSuffix: `-${entry.word}`,
                  }),
                ]
              : []),
          ],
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
          href={localePath(locale, '/words')}
          className="shrink-0 rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {pages.word.backToWords}
        </Link>
        <Link
          href={localePath(locale, `/letters/${entry.letter.toLowerCase()}`)}
          className="shrink-0 rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
        >
          {format(pages.word.backToLetter, { letter: entry.letter })}
        </Link>
        {theme ? (
          <Link
            href={localePath(locale, `/words/${theme}`)}
            className="shrink-0 rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            {themeLabel(theme, locale)}
          </Link>
        ) : null}
      </nav>

      <div className="mt-1.5 grid grid-cols-1 gap-y-2 sm:mt-2 sm:gap-y-3 lg:mt-4 lg:grid-cols-[clamp(220px,calc((100svh-var(--watch-chrome,247px))*9/16),360px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10 lg:gap-y-5">
        <header className="min-w-0 lg:col-start-2 lg:row-start-1">
          <p className="truncate text-xs font-semibold text-accent sm:text-sm">
            {pages.word.eyebrow} · {entry.letter}
            {ipa ? ` · ${ipa}` : ''}
          </p>
          <div className="mt-0.5 flex min-w-0 items-baseline gap-x-3 lg:flex-wrap lg:gap-y-1">
            <h1 className="min-w-0 max-w-full shrink-0 truncate text-2xl font-bold leading-tight sm:text-4xl lg:whitespace-normal lg:text-5xl">
              {displayWord}
            </h1>
            {meaning && (
              <p className="min-w-0 flex-1 truncate text-base font-medium text-muted-foreground sm:text-lg lg:flex-none lg:whitespace-normal lg:text-xl">
                {meaning}
              </p>
            )}
          </div>
        </header>

        <section
          aria-labelledby="word-video-title"
          className="min-w-0 lg:col-start-1 lg:row-start-1 lg:row-span-2"
        >
          <h2 id="word-video-title" className="sr-only">
            {pages.word.videoHeading}
          </h2>
          {media.b2Url ? (
            <WordVideoPlayer
              variant="watch"
              src={media.b2Url}
              lowResSrc={media.b2Url720 ?? undefined}
              defaultQuality={media.preferredQuality}
              poster={media.posterUrl ?? undefined}
              width={media.width ?? 720}
              height={media.height ?? 1280}
              title={format(pages.video.iframeTitle, { word: displayWord })}
              playLabel={locale === 'en' ? `Play ${displayWord} video` : t(`播放 ${displayWord} 视频`)}
              replayLabel={locale === 'en' ? `Replay ${displayWord} video` : t(`重播 ${displayWord} 视频`)}
              eager
            />
          ) : media.embedUrl ? (
            <div className="mx-auto aspect-[9/16] w-[min(100%,max(220px,calc((100svh-var(--watch-chrome,247px))*9/16)),420px)] overflow-hidden rounded-3xl border border-border bg-card">
              <iframe
                src={media.embedUrl}
                title={format(pages.video.iframeTitle, { word: displayWord })}
                className="block h-full w-full border-0"
                sandbox="allow-scripts allow-same-origin allow-presentation"
                allow="fullscreen; picture-in-picture"
                allowFullScreen
                loading="eager"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : null}
          {(media.b2Url || media.embedUrl) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 lg:flex-col lg:items-start lg:gap-2">
              <p className="text-sm text-muted-foreground">
                {locale === 'en'
                  ? 'Free short ABC word video for ages 2–6 · no ads, no sign-up · AI-assisted.'
                  : t('免费 ABC 单词短视频（2–6 岁 · 无广告免注册 · AI 辅助生成）。')}
              </p>
              {watchLinks.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {watchLinks.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block rounded-xl border border-border px-3 py-1.5 text-sm font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                      >
                        {link.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
        </section>

        <section
          aria-label={displayWord}
          className="mt-6 min-w-0 rounded-3xl border border-border bg-card p-6 sm:p-8 lg:col-start-2 lg:row-start-2 lg:mt-0"
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            {wordImgPath ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={wordImgPath}
                alt={wordImgAlt}
                width={512}
                height={512}
                loading="lazy"
                decoding="async"
                className="size-24 shrink-0 object-contain sm:size-28"
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid size-24 shrink-0 place-items-center rounded-3xl bg-primary text-6xl font-bold text-primary-foreground sm:size-28 sm:text-7xl"
              >
                {playWord?.emoji ?? entry.letter}
              </span>
            )}
            <div className="min-w-0 flex-1">
              {locale === 'en' && playWord?.zh && playWord.pinyin && (
                <p className="mb-2 text-base font-medium text-muted-foreground">
                  In Chinese, &ldquo;{displayWord}&rdquo; is {playWord.zh} ({playWord.pinyin}
                  {playWord.enHomo ? ` — sounds like '${playWord.enHomo}'` : ''}).
                </p>
              )}
              <p className="text-lg leading-8 text-muted-foreground text-pretty">{summaryLine}</p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  href={localePath(locale, `/play/${entry.word}`)}
                  className="inline-block rounded-full bg-accent px-6 py-3 font-bold text-accent-foreground transition hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  🎮 {locale === 'en' ? `Play the "${displayWord}" listen-and-tap game` : t(`玩 ${displayWord} 听音点选小游戏`)}
                </Link>
                {cmsVideo ? (
                  <Link
                    href={localePath(locale, `/videos/${cmsVideo.slug}`)}
                    className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                  >
                    {pages.word.cmsVideoLink} →
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      </div>

      {ipa || exampleEn || phonics || rhymes.length > 0 ? (
        <section aria-labelledby="word-facts-title" className="mt-12">
          <h2 id="word-facts-title" className="text-xl font-bold">
            {locale === 'en' ? `Pronunciation & example for "${displayWord}"` : t(`${displayWord} 发音与例句`)}
          </h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {ipa ? (
              <div className="rounded-3xl border border-border bg-card p-5">
                <dt className="text-sm font-semibold text-muted-foreground">
                  {locale === 'en' ? 'Pronunciation (IPA)' : t('发音（音标）')}
                </dt>
                <dd className="mt-1 text-xl font-bold">{ipa}</dd>
              </div>
            ) : null}
            {phonics ? (
              <div className="rounded-3xl border border-border bg-card p-5">
                <dt className="text-sm font-semibold text-muted-foreground">
                  {locale === 'en' ? 'Phonics chunks' : t('自然拼读拆分')}
                </dt>
                <dd className="mt-1 text-xl font-bold">{phonics}</dd>
              </div>
            ) : null}
          </dl>
          {exampleEn ? (
            <div className="mt-4 rounded-3xl border border-border bg-card p-6">
              <p className="text-sm font-semibold text-muted-foreground">
                {locale === 'en' ? 'Example sentence' : t('例句')}
              </p>
              <p className="mt-2 text-xl font-semibold">{exampleEn}</p>
              {exampleZh ? <p className="mt-2 text-muted-foreground">{exampleZh}</p> : null}
            </div>
          ) : null}
          {rhymes.length > 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              {locale === 'en' ? `Rhyming words: ${rhymes.join(', ')}` : t(`押韵词：${rhymes.join('、')}`)}
            </p>
          ) : null}
        </section>
      ) : null}

      <WordSpeakPractice
        word={entry.word}
        displayWord={displayWord}
        ipa={ipa}
        exampleEn={exampleEn}
        exampleZh={exampleZh}
        locale={locale}
      />

      <section aria-labelledby="word-story-title" className="mt-12">
        <h2 id="word-story-title" className="text-xl font-bold">
          {pages.word.storyHeading}
        </h2>
        {storyParas.length > 0 ? (
          <>
            <p className="mt-2 text-sm text-muted-foreground">
              {locale === 'en'
                ? 'Spoken story transcript for the short video above — read along out loud with your child.'
                : t('以下为上方单词短视频配音文字稿，家长可陪孩子一边看视频一边指认跟读。')}
            </p>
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
          </>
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

      {isCommentsEnabled() ? (
        <WordComments word={entry.word} displayWord={displayWord} locale={locale} />
      ) : null}

      <nav aria-labelledby="word-keep-title" className="mt-12 border-t border-border pt-8">
        <h2 id="word-keep-title" className="text-xl font-bold">
          {locale === 'en' ? 'Keep learning on EnWords' : t('继续学习')}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          <li>
            <Link href={localePath(locale, `/letters/${entry.letter.toLowerCase()}`)} className={chipClass}>
              {format(pages.word.backToLetter, { letter: entry.letter })}
            </Link>
          </li>
          {theme ? (
            <li>
              <Link href={localePath(locale, `/words/${theme}`)} className={chipClass}>
                {themeLabel(theme, locale)}
              </Link>
            </li>
          ) : null}
          <li>
            <Link href={localePath(locale, '/words')} className={chipClass}>
              {pages.word.backToWords}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/videos')} className={chipClass}>
              {locale === 'en' ? 'All ABC videos' : t('全部视频')}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/game')} className={chipClass}>
              {locale === 'en' ? 'All word games' : t('全部单词小游戏')}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/phonics-for-kids')} className={chipClass}>
              {locale === 'en' ? 'Phonics for kids' : locale === 'zh-hant' ? '兒童自然拼讀' : '儿童自然拼读'}
            </Link>
          </li>
          <li>
            <Link href={localePath(locale, '/kids-learn-english')} className={chipClass}>
              {locale === 'en' ? 'Kids learn English at home' : locale === 'zh-hant' ? '小孩學英文入門指南' : '小孩学英文入门指南'}
            </Link>
          </li>
        </ul>
        {siblingWords.length > 0 ? (
          <>
            <h3 className="mt-6 text-base font-bold">
              {locale === 'en'
                ? `More letter ${entry.letter} word videos`
                : t(`更多字母 ${entry.letter} 单词视频`)}
            </h3>
            <ul className="mt-3 flex flex-wrap gap-2">
              {siblingWords.map((item) => {
                const itemMeaning = localizeText(item.meaning ?? findLetterWord(item.word)?.zh ?? null, locale)
                return (
                  <li key={item.word}>
                    <Link href={localePath(locale, `/words/${item.word}`)} className={chipClass}>
                      {capitalize(item.word)}
                      {locale !== 'en' && itemMeaning ? `（${itemMeaning}）` : ''}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </>
        ) : null}
      </nav>
    </article>
  )
}
