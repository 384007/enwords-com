import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { CONTENT_UPDATED, type GuideContent } from '@/lib/content/guides'
import { PARENT_QUESTION_SLUGS, findParentQuestion, type ParentQuestion } from '@/lib/content/parent-questions'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type ParentQuestionPageProps = {
  params: Promise<{ locale: string; question: string }>
}

const QUESTION_LOCALES: readonly Locale[] = ['en', 'zh-hant']

/** English and Traditional Chinese are translation pairs; Simplified Chinese has no question pages. */
function guideFor(question: ParentQuestion, locale: Locale): GuideContent | null {
  if (locale === 'en') return question.en
  if (locale === 'zh-hant') return localizeContent(question.zh, locale)
  return null
}

export function generateStaticParams() {
  // Return the full param set for every locale that has question pages
  // (en + zh-hant; Simplified Chinese has none). The parent [locale]
  // values are listed explicitly here so the cross-product is unambiguous.
  return QUESTION_LOCALES.flatMap((locale) =>
    PARENT_QUESTION_SLUGS.map((slug) => ({ locale, question: slug })),
  )
}

export async function generateMetadata({ params }: ParentQuestionPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { question: slug } = await params
  const question = findParentQuestion(slug)
  const guide = question ? guideFor(question, locale) : null
  if (!guide) notFound()

  return buildPageMetadata({
    locale,
    path: `/parents/${slug}`,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: QUESTION_LOCALES,
  })
}

export default async function ParentQuestionPage({ params }: ParentQuestionPageProps) {
  const locale = await resolveLocale(params)
  const { question: slug } = await params
  const question = findParentQuestion(slug)
  const guide = question ? guideFor(question, locale) : null
  if (!guide) notFound()

  const { nav } = getDictionary(locale)
  const pagePath = `/parents/${slug}`

  return (
    <>
      <JsonLd
        data={pageGraph({
          locale,
          path: pagePath,
          name: guide.meta.title,
          description: guide.meta.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: nav.parents, path: localePath(locale, '/parents') },
            { name: guide.breadcrumbName, path: localePath(locale, pagePath) },
          ],
          faq: [{ question: guide.h1, answer: guide.summary }, ...guide.faq],
          learningResourceType: 'Guide',
          article: { headline: guide.h1, datePublished: question?.updatedAt ?? CONTENT_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
