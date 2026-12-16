import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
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
import { learningResourceNode, pageGraph, videoObjectNode } from '@/lib/seo/schema'
import {
  WORD_VIDEO_UPLOAD_DATE,
  cleanVideoTranscript,
  getPublishedVideoBySlug,
  resolveWordVideoMedia,
  resolveWordVideoMeta,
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
  const { title, description } = resolveWordVideoMeta(entry, locale)
  const media = resolveWordVideoMedia(entry)
  const hasVideo = (media.hasB2 || media.hasYt) && Boolean(media.thumbnailUrl)
  const posterImage = media.posterUrl ?? media.thumbnailUrl

  return buildPageMetadata({
    locale,
    path: `/words/${entry.word}`,
    title,
    description,
    ...(hasVideo && posterImage
      ? {
          ogType: 'video.other',
          ogImage: { url: posterImage, alt: title },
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

  const summaryLine =
    locale === 'en'
      ? `"${displayWord}"${ipa ? ` (${ipa})` : ''} is a letter ${entry.letter} English word for ages 2–6.${exampleEn ? ` Example: "${exampleEn}"` : ''} Watch the free short ABC story video below, read along with the transcript, or practise in the listening game.`
      : t(
          `「${displayWord}」${ipa ? `（${ipa}）` : ''}是字母 ${entry.letter} 的幼儿英语启蒙单词${meaning ? `，中文意思是「${meaning}」` : ''}，适合 2–6 岁家庭共学。${exampleEn ? `例句：「${exampleEn}」${exampleZh ? `（${exampleZh}）` : ''}` : ''}可在下方免费观看单词短视频、跟读文字稿或进入听音小游戏。`,
        )

  const chipClass =
    'inline-block rounded-full border border-border px-4 py-2 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

  return (
    <article className="mx-auto max-w-4xl px-4 py-6 sm:px-8 sm:py-12">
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
                    name: title,
                    description,
                    contentUrl: media.contentUrl,
                    embedUrl: media.playerEmbedUrl,
                    transcript: cleanedEnglishStory,
                    thumbnailUrl: media.thumbnailUrl as string,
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
        {theme ? (
          <Link
            href={localePath(locale, `/words/${theme}`)}
            className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            {themeLabel(theme, locale)}
          </Link>
        ) : null}
      </nav>

      <div className="mt-5 grid grid-cols-[minmax(0,1fr)_clamp(132px,44vw,260px)] grid-rows-[auto_1fr] items-start gap-x-3 gap-y-4 sm:gap-x-6 md:mt-8 md:grid-cols-[minmax(0,1fr)_300px] md:gap-x-8 md:gap-y-6">
        <header className="col-start-1 row-start-1 min-w-0">
          <div className="flex flex-col items-start gap-2.5 sm:gap-4 md:flex-row md:items-center md:gap-6">
            {(wordImages as Record<string, string>)[entry.word] ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={(wordImages as Record<string, string>)[entry.word]}
                alt={displayWord}
                width={512}
                height={512}
                className="size-14 shrink-0 object-contain min-[360px]:size-16 sm:size-24 md:size-32"
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary text-3xl font-bold text-primary-foreground min-[360px]:size-16 min-[360px]:text-4xl sm:size-24 sm:rounded-3xl sm:text-6xl md:size-32 md:text-7xl"
              >
                {playWord?.emoji ?? entry.letter}
              </span>
            )}
            <div className="w-full min-w-0">
              <p className="text-xs font-semibold text-accent break-words sm:text-sm">
                {pages.word.eyebrow} · {entry.letter}
                {ipa ? ` · ${ipa}` : ''}
              </p>
              <h1 className="mt-1 text-[clamp(1.375rem,6.5vw,2.25rem)] font-bold leading-tight text-balance break-words sm:text-5xl">
                {displayWord}
              </h1>
              {meaning && (
                <p className="mt-1 text-sm text-muted-foreground break-words sm:mt-2 sm:text-lg">
                  {meaning}
                </p>
              )}
              {locale === 'en' && playWord?.zh && playWord.pinyin && (
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground break-words sm:text-base">
                  In Chinese, &ldquo;{displayWord}&rdquo; is {playWord.zh} ({playWord.pinyin}
                  {playWord.enHomo ? ` — sounds like '${playWord.enHomo}'` : ''}).
                </p>
              )}
            </div>
          </div>
        </header>

        <section
          aria-labelledby="word-video-title"
          className="col-start-2 row-start-1 row-span-2 min-w-0 md:w-[300px]"
        >
          <h2 id="word-video-title" className="text-base font-bold sm:text-xl">
            {pages.word.videoHeading}
          </h2>
          <div className="mt-2 sm:mt-3">
            {media.b2Url ? (
              <video
                src={media.b2Url}
                poster={media.posterUrl ?? undefined}
                title={format(pages.video.iframeTitle, { word: displayWord })}
                className="block aspect-[9/16] h-auto w-full rounded-2xl border border-border bg-card object-cover md:rounded-3xl"
                controls
                playsInline
                preload="metadata"
              />
            ) : media.embedUrl ? (
              <iframe
                src={media.embedUrl}
                title={format(pages.video.iframeTitle, { word: displayWord })}
                className="block aspect-video w-full rounded-2xl border border-border md:rounded-3xl"
                sandbox="allow-scripts allow-same-origin allow-presentation"
                allow="fullscreen; picture-in-picture"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            ) : null}
          </div>
          {(media.b2Url || media.embedUrl) && (
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground sm:mt-3 sm:text-sm">
              {locale === 'en'
                ? 'Free short ABC word video for ages 2–6 · no ads, no sign-up · AI-assisted.'
                : t('免费 ABC 单词短视频（2–6 岁 · 无广告免注册 · AI 辅助生成）。')}
            </p>
          )}
          {watchLinks.length > 0 ? (
            <div className="mt-3 sm:mt-4">
              <h3 className="text-sm font-semibold sm:text-base">{pages.word.watchHeading}</h3>
              <ul className="mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
                {watchLinks.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block rounded-xl border border-border px-2.5 py-1.5 text-xs font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4 sm:py-2 sm:text-base"
                    >
                      {link.label} ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <div className="col-start-1 row-start-2 min-w-0">
          <p className="text-xs leading-5 text-muted-foreground text-pretty min-[360px]:text-sm min-[360px]:leading-6 md:text-lg md:leading-8">
            {summaryLine}
          </p>
          <p className="mt-4 md:mt-6">
            <Link
              href={localePath(locale, `/play/${entry.word}`)}
              className="inline-block rounded-2xl bg-accent px-3.5 py-2.5 text-xs font-bold leading-snug text-accent-foreground transition hover:bg-accent-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-[360px]:text-sm md:rounded-full md:px-6 md:py-3 md:text-base"
            >
              🎮 {locale === 'en' ? `Play the "${displayWord}" listen-and-tap game` : t(`玩 ${displayWord} 听音点选小游戏`)}
            </Link>
          </p>
          {cmsVideo ? (
            <p className="mt-3 md:mt-4">
              <Link
                href={localePath(locale, `/videos/${cmsVideo.slug}`)}
                className="text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:text-base"
              >
                {pages.word.cmsVideoLink} →
              </Link>
            </p>
          ) : null}
        </div>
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
