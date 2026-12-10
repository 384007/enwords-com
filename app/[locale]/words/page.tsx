import type { Metadata } from 'next'
import Link from 'next/link'
import { ComingSoon } from '@/components/coming-soon'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { WORD_VIDEO_ENTRIES, wordVideosByLetter } from '@/lib/content/word-videos'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTERS } from '@/lib/letters'
import { pageGraph } from '@/lib/seo/schema'

type WordsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/words'

export async function generateMetadata({ params }: WordsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.words.title,
    description: meta.words.description,
  })
}

function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1)
}

export default async function WordsPage({ params }: WordsPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const groups = LETTERS.map((letter) => ({ letter, words: wordVideosByLetter(letter) })).filter(
    (group) => group.words.length > 0,
  )

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: dict.meta.words.title,
          description: dict.meta.words.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.nav.words, path: localePath(locale, PAGE_PATH) },
          ],
        })}
      />
      <PageIntro eyebrow={dict.pages.words.eyebrow} title={dict.pages.words.title} description={dict.pages.words.description} />

      <div className="mt-14">
        {WORD_VIDEO_ENTRIES.length > 0 ? (
          <div className="space-y-12">
            {groups.map((group) => (
              <section key={group.letter} aria-labelledby={`words-letter-${group.letter}`}>
                <h2
                  id={`words-letter-${group.letter}`}
                  className="text-2xl font-bold"
                >
                  <Link
                    href={localePath(locale, `/letters/${group.letter.toLowerCase()}`)}
                    className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    {group.letter}
                  </Link>
                </h2>
                <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.words.map((entry) => {
                    const meaning =
                      locale === 'zh-hant' && entry.meaning ? toTraditional(entry.meaning) : entry.meaning
                    return (
                      <li key={entry.word}>
                        <Link
                          href={localePath(locale, `/words/${entry.word}`)}
                          className="group flex h-full flex-col gap-1 rounded-3xl border border-border bg-card p-5 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <span className="text-xl font-bold">
                            {capitalize(entry.word)}
                            {locale !== 'en' && meaning ? `（${meaning}）` : ''}
                          </span>
                          {locale === 'en' && meaning ? (
                            <span className="text-sm text-muted-foreground">{meaning}</span>
                          ) : null}
                        <span className="mt-1 text-sm font-semibold text-muted-foreground">
                          {entry.youtubeId ? 'YouTube' : ''}
                          {entry.youtubeId && (entry.instagramUrl || entry.tiktokUrl) ? ' · ' : ''}
                          {entry.instagramUrl ? 'Instagram' : ''}
                          {entry.instagramUrl && entry.tiktokUrl ? ' · ' : ''}
                          {entry.tiktokUrl ? 'TikTok' : ''}
                        </span>
                      </Link>
                    </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <ComingSoon title={dict.pages.words.emptyTitle} message={dict.pages.words.emptyMessage} />
        )}
      </div>
    </div>
  )
}
