import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { TODDLER_ENGLISH_EN } from '@/lib/content/english-guides'
import { CONTENT_UPDATED } from '@/lib/content/guides'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type ToddlerEnglishPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/toddler-english'

export function generateStaticParams() {
  return [{ locale: 'en' }]
}

export async function generateMetadata({ params }: ToddlerEnglishPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  if (locale !== 'en') return {}

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: TODDLER_ENGLISH_EN.meta.title,
    description: TODDLER_ENGLISH_EN.meta.description,
    locales: ['en'],
  })
}

export default async function ToddlerEnglishPage({ params }: ToddlerEnglishPageProps) {
  const locale = await resolveLocale(params)
  if (locale !== 'en') notFound()

  const { nav } = getDictionary(locale)
  const guide = TODDLER_ENGLISH_EN

  return (
    <>
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: guide.meta.title,
          description: guide.meta.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: guide.breadcrumbName, path: localePath(locale, PAGE_PATH) },
          ],
          faq: guide.faq,
          learningResourceType: 'Guide',
          article: { headline: guide.h1, datePublished: CONTENT_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
