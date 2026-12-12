import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { EARLY_ENGLISH_GUIDE, CONTENT_UPDATED } from '@/lib/content/guides'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type EarlyEnglishPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/early-english'

function isChineseLocale(locale: Locale) {
  return CHINESE_LOCALES.includes(locale)
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: EarlyEnglishPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  if (!isChineseLocale(locale)) return {}

  const guide = localizeContent(EARLY_ENGLISH_GUIDE, locale)
  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: CHINESE_LOCALES,
  })
}

export default async function EarlyEnglishPage({ params }: EarlyEnglishPageProps) {
  const locale = await resolveLocale(params)
  if (!isChineseLocale(locale)) notFound()

  const { nav } = getDictionary(locale)
  const guide = localizeContent(EARLY_ENGLISH_GUIDE, locale)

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
