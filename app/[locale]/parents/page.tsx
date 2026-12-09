import type { Metadata } from 'next'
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

/** Question pages exist in English and Traditional Chinese only. */
function questionLinksFor(locale: Locale) {
  return PARENT_QUESTIONS.map((question) => ({
    slug: question.slug,
    title: locale === 'en' ? question.en.h1 : localizeContent(question.zh.h1, locale),
  }))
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
          })}
        />
        <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
          <PageIntro eyebrow={pages.parents.eyebrow} title={pages.parents.title} description={pages.parents.description} />
        </div>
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
          article: { headline: guide.h1, datePublished: CONTENT_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
      {locale === 'zh-hant' && (
        <QuestionList locale={locale} heading={dict.pages.parents.questionsHeading} questions={questionLinksFor(locale)} />
      )}
    </>
  )
}
