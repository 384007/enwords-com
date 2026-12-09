import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { LetterGuideSection } from '@/components/letter-guide'
import { VideoCard } from '@/components/video-card'
import { getLetterGuide } from '@/lib/content/letters'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { format } from '@/lib/i18n/format'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { LETTERS, letterToSlug, slugToLetter, type Letter } from '@/lib/letters'
import { learningResourceNode, pageGraph } from '@/lib/seo/schema'
import { getVideosByLetter } from '@/lib/videos'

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
          extraNodes: [
            learningResourceNode({
              locale,
              path: pagePath,
              name: title,
              description: guide.answer,
              learningResourceType: 'Phonics lesson',
            }),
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
        </div>
      </header>

      <LetterGuideSection letter={letter} guide={guide} copy={pages.letterGuide} />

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
