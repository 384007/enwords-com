import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { wordsForLetter, wordsForTheme } from '@/lib/content/letter-words'
import { QUALIFYING_THEMES, themeLabel } from '@/lib/content/word-themes'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { LETTERS, letterToSlug } from '@/lib/letters'
import { pageGraph, type FaqEntry } from '@/lib/seo/schema'

type EnglishWordsForKidsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/english-words-for-kids'

const FAQS: FaqEntry[] = [
  {
    question: 'Where should kids start learning English words?',
    answer:
      'Start with words they can see and touch: body parts, animals, food and things at home. Learn 2–3 new words a day with a picture and a short video, then point at the real thing and say the word out loud.',
  },
  {
    question: 'How many words should a child learn each day?',
    answer:
      'Two or three new words a day is enough, in under 10 minutes. Review them the next day, then again after three days and after a week. Reviewing matters more than adding new words.',
  },
  {
    question: 'Should kids memorize English words?',
    answer:
      'No — do not drill memorization. Kids learn words by seeing them again and again: in pictures, in videos, and in everyday life. A word seen a dozen times is learned without forcing it.',
  },
]

/** English only: the Chinese hubs live at /words. */
export async function generateMetadata({ params }: EnglishWordsForKidsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  if (locale !== 'en') notFound()
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.englishWordsForKids.title,
    description: meta.englishWordsForKids.description,
    locales: ['en'],
  })
}

export default async function EnglishWordsForKidsPage({ params }: EnglishWordsForKidsPageProps) {
  const locale = await resolveLocale(params)
  if (locale !== 'en') notFound()
  const dict = getDictionary(locale)
  const themes = QUALIFYING_THEMES.map((theme) => ({
    theme,
    label: themeLabel(theme, locale),
    count: wordsForTheme(theme).length,
  }))
  const letters = LETTERS.map((letter) => ({
    letter,
    count: wordsForLetter(letter).length,
  }))

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: dict.meta.englishWordsForKids.title,
          description: dict.meta.englishWordsForKids.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: 'English words for kids', path: localePath(locale, PAGE_PATH) },
          ],
          faq: FAQS,
          learningResourceType: 'Guide',
        })}
      />
      <PageIntro
        eyebrow="Word list"
        title={dict.meta.englishWordsForKids.title}
        description={dict.meta.englishWordsForKids.description}
      />

      <section aria-labelledby="english-words-letters" className="mt-14">
        <h2 id="english-words-letters" className="text-2xl font-bold">
          Words by letter
        </h2>
        <p className="mt-3 text-lg leading-8 text-muted-foreground text-pretty">
          Every letter has its own word list with pronunciation, a simple example sentence and a free short video
          where one exists.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {letters.map((item) => (
            <li key={item.letter}>
              <Link
                href={localePath(locale, `/letters/${letterToSlug(item.letter)}`)}
                className="group flex h-full flex-col items-center gap-1 rounded-3xl border border-border bg-card p-5 text-center transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-4xl font-bold">{item.letter}</span>
                <span className="text-sm text-muted-foreground">{item.count} words</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="english-words-themes" className="mt-16">
        <h2 id="english-words-themes" className="text-2xl font-bold">
          Words by theme
        </h2>
        <p className="mt-3 text-lg leading-8 text-muted-foreground text-pretty">
          One word list per theme, with pronunciation, example sentences and videos.
        </p>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {themes.map((item) => (
            <li key={item.theme}>
              <Link
                href={localePath(locale, `/words/${item.theme}`)}
                className="group flex h-full flex-col gap-1 rounded-3xl border border-border bg-card p-5 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span className="text-xl font-bold">{item.label}</span>
                <span className="text-sm text-muted-foreground">{item.count} words</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="english-words-faq" className="mt-16">
        <h2 id="english-words-faq" className="text-2xl font-bold">
          Questions about learning English words
        </h2>
        <div className="mt-6 space-y-4">
          {FAQS.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <p className="mt-14 text-lg leading-8 text-muted-foreground text-pretty">
        <Link
          href={localePath(locale, '/words')}
          className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          See the full word index
        </Link>
      </p>
    </div>
  )
}
