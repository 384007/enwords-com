import type { Metadata } from 'next'
import Link from 'next/link'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { QuestionList } from '@/components/question-list'
import { CONTENT_UPDATED, PARENTS_GUIDE } from '@/lib/content/guides'
import { PARENT_QUESTIONS } from '@/lib/content/parent-questions'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type ParentsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/parents'

/** English guide pages linked from the English parents hub. */
const EN_GUIDE_LINKS = [
  { path: '/kids-learn-english', label: 'Kids learn English: a starter guide for ages 2–6' },
  { path: '/kids-english-learning-methods', label: 'Kids English learning methods: 6 ways that work' },
  { path: '/children-english-enlightenment', label: 'Children English enlightenment: starting from zero' },
  { path: '/age-guide', label: 'English by age: what to do at 2, 3, 4, 5 and 6' },
  { path: '/children-english-textbooks', label: 'Children English textbooks: types compared, free alternatives' },
  { path: '/children-english-cartoons', label: 'Children English cartoons: choosing and watching well' },
  { path: '/free-resources', label: 'Free resources: videos, flashcards, worksheets and stories' },
  { path: '/printable-flashcards', label: 'Free printable A–Z flashcards (no sign-up)' },
  { path: '/game', label: 'Free English word games: listen, tap, match and spell (ages 2–6)' },
  { path: '/kids-english-songs', label: 'Kids English songs: choosing and using them by age' },
  { path: '/phonics-for-kids', label: 'What is phonics? When to start and how to practise' },
  { path: '/sight-words-for-kids', label: 'Sight words for kids: the first 40 to learn' },
  { path: '/english-listening-for-kids', label: 'English listening for kids: practise by age' },
  { path: '/cvc-words-for-kids', label: 'CVC words for kids: first phonics word list' },
  { path: '/english-games-for-kids', label: 'English games for kids: what to play by age' },
  { path: '/english-for-age-3-4', label: 'English for 3–4 year olds: a 10-minute daily routine' },
  { path: '/english-for-age-4-5', label: 'English for 4–5 year olds: letters and words together' },
  { path: '/english-for-age-5-6', label: 'English for 5–6 year olds: early phonics and echo-reading' },
  { path: '/faq', label: 'Parent FAQ: when to start, how long, which materials' },
  { path: '/first-300-english-words', label: 'First 300 English words for kids, by theme' },
]

/** Question pages exist in all three locales; zh also has the dedicated teach-english-words guide. */
function questionLinksFor(locale: Locale) {
  const shared = PARENT_QUESTIONS.map((question) => ({
    slug: question.slug,
    title: locale === 'en' ? question.en.h1 : localizeContent(question.zh.h1, locale),
  }))
  if (locale === 'zh') {
    return [{ slug: 'teach-english-words', title: '小孩如何学英文单词' }, ...shared]
  }
  return shared
}

export async function generateMetadata({ params }: ParentsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)

  if (locale === 'en') {
    const { meta } = getDictionary(locale)
    return buildPageMetadata({
      locale,
      path: PAGE_PATH,
      title: meta.parents.title,
      description: meta.parents.description,
      locales: ['en'],
    })
  }

  const guide = localizeContent(PARENTS_GUIDE, locale)
  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: CHINESE_LOCALES,
  })
}

export default async function ParentsPage({ params }: ParentsPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)

  if (locale === 'en') {
    const { pages, meta, nav } = dict
    return (
      <>
        <JsonLd
          data={pageGraph({
            locale,
            path: PAGE_PATH,
            name: meta.parents.title,
            description: meta.parents.description,
            crumbs: [
              { name: nav.home, path: localePath(locale) },
              { name: nav.parents, path: localePath(locale, PAGE_PATH) },
            ],
            learningResourceType: 'Collection',
          })}
        />
        <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
          <PageIntro eyebrow={pages.parents.eyebrow} title={pages.parents.title} description={pages.parents.description} />
        </div>
        <section aria-labelledby="parent-guides-title" className="mx-auto max-w-3xl px-5 pb-16 sm:px-8">
          <h2 id="parent-guides-title" className="text-2xl font-bold">
            Guides for parents
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {EN_GUIDE_LINKS.map((guide) => (
              <li key={guide.path}>
                <Link
                  href={localePath(locale, guide.path)}
                  className="block rounded-2xl border border-border bg-card px-5 py-4 font-semibold leading-7 transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {guide.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <QuestionList locale={locale} heading={pages.parents.questionsHeading} questions={questionLinksFor(locale)} />
      </>
    )
  }

  const guide = localizeContent(PARENTS_GUIDE, locale)

  return (
    <>
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: guide.meta.title,
          description: guide.meta.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: guide.breadcrumbName, path: localePath(locale, PAGE_PATH) },
          ],
          faq: guide.faq,
          learningResourceType: 'Guide',
          article: { headline: guide.h1, datePublished: CONTENT_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
      <QuestionList locale={locale} heading={dict.pages.parents.questionsHeading} questions={questionLinksFor(locale)} />
    </>
  )
}
