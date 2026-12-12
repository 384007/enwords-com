import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { LetterGuideSection } from '@/components/letter-guide'
import { LetterWordTable } from '@/components/letter-word-table'
import { VideoCard } from '@/components/video-card'
import { getLetterGuide } from '@/lib/content/letters'
import {
  letterFaqs,
  letterWordsSummary,
  wordsForLetter,
} from '@/lib/content/letter-words'
import { WORD_VIDEO_ENTRIES } from '@/lib/content/word-videos'
import { QUALIFYING_THEMES, themeLabel } from '@/lib/content/word-themes'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { format } from '@/lib/i18n/format'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS, letterToSlug, slugToLetter, type Letter } from '@/lib/letters'
import { learningResourceNode, pageGraph, pageUrl, videoObjectNode } from '@/lib/seo/schema'
import { WORD_VIDEO_UPLOAD_DATE, b2PosterUrl, b2VideoUrl, getVideosByLetter, youtubeEmbedUrl } from '@/lib/videos'

type LetterPageProps = {
  params: Promise<{ locale: string; letter: string }>
}

function describeLetter(letter: Letter, locale: Locale) {
  const { meta } = getDictionary(locale)
  const guide = getLetterGuide(letter, locale)
  const vars = { letter, name: guide.name, sound: guide.sound, examples: guide.examplesText }
  return {
    title: format(meta.letter.title, vars),
    description: format(meta.letter.description, vars),
  }
}

export function generateStaticParams() {
  return LETTERS.map((letter) => ({ letter: letterToSlug(letter) }))
}

export async function generateMetadata({ params }: LetterPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const letter = slugToLetter((await params).letter)
  if (!letter) return {}

  const { title, description } = describeLetter(letter, locale)
  return buildPageMetadata({
    locale,
    path: `/letters/${letterToSlug(letter)}`,
    title,
    description,
  })
}

export default async function LetterPage({ params }: LetterPageProps) {
  const locale = await resolveLocale(params)
  const letter = slugToLetter((await params).letter)
  if (!letter) notFound()

  const dict = getDictionary(locale)
  const { pages, common, nav } = dict
  const guide = getLetterGuide(letter, locale)
  const { title, description } = describeLetter(letter, locale)
  const videos = await getVideosByLetter(letter)
  const index = LETTERS.indexOf(letter)
  const previousLetter = index > 0 ? LETTERS[index - 1] : null
  const nextLetter = index < LETTERS.length - 1 ? LETTERS[index + 1] : null
  const lower = letterToSlug(letter)
  const pagePath = `/letters/${lower}`

  // GEO upgrade (Dec 2026): real HTML word table, per-letter FAQs and
  // VideoObject data for the letter's word videos. B2 videos are preferred:
  // contentUrl points at the B2 mp4, thumbnail at the sui2 cover poster;
  // the YouTube embed is kept as a fallback player when one exists.
  const wordRows = wordsForLetter(letter)
  const faqs = letterFaqs(letter, locale)
  const summary = letterWordsSummary(letter, locale)
  const letterThemes = QUALIFYING_THEMES.filter((theme) =>
    wordRows.some((row) => row.theme === theme),
  )
  const videoObjects = WORD_VIDEO_ENTRIES.filter(
    (entry) =>
      entry.letter === letter &&
      (entry.b2File || (entry.youtubeId && entry.thumbnailUrl)),
  ).map((entry) => {
    const b2Url = b2VideoUrl(entry.b2File)
    const posterUrl = b2PosterUrl(entry.b2Poster)
    const embedUrl =
      youtubeEmbedUrl(entry.youtubeUrl ?? undefined) ?? pageUrl(locale, `/words/${entry.word}`)
    const firstParagraph = entry.story.split('\n\n')[0] ?? entry.story
    const meaning =
      locale === 'en' || !entry.meaning
        ? null
        : locale === 'zh-hant'
          ? toTraditional(entry.meaning)
          : entry.meaning
    return videoObjectNode({
      locale,
      path: pagePath,
      name: meaning ? `${entry.word}（${meaning}）` : entry.word,
      description: firstParagraph.slice(0, 200),
      embedUrl,
      ...(b2Url ? { contentUrl: b2Url } : {}),
      transcript: firstParagraph,
      thumbnailUrl: posterUrl ?? entry.thumbnailUrl ?? '',
      uploadDate: WORD_VIDEO_UPLOAD_DATE,
      idSuffix: `-${entry.word}`,
    })
  })

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
      <JsonLd
        data={pageGraph({
          locale,
          path: pagePath,
          name: title,
          description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: nav.letters, path: localePath(locale, '/letters') },
            { name: letter, path: localePath(locale, pagePath) },
          ],
          faq: faqs,
          extraNodes: [
            learningResourceNode({
              locale,
              path: pagePath,
              name: title,
              description: guide.answer,
              learningResourceType: 'Phonics lesson',
            }),
            ...videoObjects,
          ],
        })}
      />

      <nav aria-label={common.breadcrumb} className="text-sm text-muted-foreground">
        <ol className="flex items-center gap-2">
          <li>
            <Link
              href={localePath(locale, '/letters')}
              className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              {nav.letters}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="text-foreground">
            {letter}
          </li>
        </ol>
      </nav>

      <header className="mt-8 flex flex-wrap items-start gap-6">
        <span
          aria-hidden="true"
          className="grid size-28 shrink-0 place-items-center rounded-3xl bg-primary text-7xl font-bold text-primary-foreground"
        >
          {letter}
        </span>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-accent">{format(pages.letter.subtitle, { letter, lower })}</p>
          <h1 className="mt-2 text-4xl font-bold text-balance sm:text-5xl">{format(pages.letter.title, { letter })}</h1>
          <p className="mt-4 text-lg leading-8 text-muted-foreground text-pretty">{guide.answer}</p>
          <p className="mt-4 text-lg leading-8 text-pretty">{summary}</p>
        </div>
      </header>

      <LetterGuideSection letter={letter} guide={guide} copy={pages.letterGuide} />

      <LetterWordTable letter={letter} rows={wordRows} locale={locale} copy={pages.letterWords} />

      <section aria-labelledby="letter-faq" className="mt-16">
        <h2 id="letter-faq" className="text-2xl font-bold">
          {format(pages.letterWords.faqHeading, { letter })}
        </h2>
        <div className="mt-6 space-y-4">
          {faqs.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="letter-videos-title" className="mt-16">
        <h2 id="letter-videos-title" className="text-2xl font-bold">
          {format(common.letterVideoList, { letter })}
        </h2>
        <div className="mt-6">
          {videos.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {videos.map((video) => (
                <li key={video.slug}>
                  <VideoCard video={video} locale={locale} dict={dict} />
                </li>
              ))}
            </ul>
          ) : (
            <ComingSoon title={pages.letter.emptyTitle} message={format(pages.letter.emptyMessage, { letter })} />
          )}
        </div>
      </section>

      <nav aria-labelledby="letter-related" className="mt-16 border-t border-border pt-8">
        <h2 id="letter-related" className="text-xl font-bold">
          {pages.letterWords.relatedHeading}
        </h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          <li>
            <Link
              href={localePath(locale, '/words')}
              className="inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              {pages.letterWords.wordsLinkLabel}
            </Link>
          </li>
          {letterThemes.map((theme) => (
            <li key={theme}>
              <Link
                href={localePath(locale, `/words/${theme}`)}
                className="inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
              >
                {themeLabel(theme, locale)}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={
                locale === 'zh'
                  ? localePath(locale, '/parents/teach-english-words')
                  : localePath(locale, '/parents')
              }
              className="inline-block rounded-full border border-border px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
            >
              {pages.letterWords.guideLinkLabel}
            </Link>
          </li>
        </ul>
      </nav>

      <nav aria-label={common.letterNav} className="mt-16 grid grid-cols-2 gap-4 border-t border-border pt-8">
        {previousLetter ? (
          <Link
            href={localePath(locale, `/letters/${letterToSlug(previousLetter)}`)}
            className="rounded-2xl border border-border px-5 py-4 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            {format(pages.letter.previous, { letter: previousLetter })}
          </Link>
        ) : (
          <span />
        )}
        {nextLetter ? (
          <Link
            href={localePath(locale, `/letters/${letterToSlug(nextLetter)}`)}
            className="rounded-2xl border border-border px-5 py-4 text-right font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
          >
            {format(pages.letter.next, { letter: nextLetter })}
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  )
}
