import type { Metadata } from 'next'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { PHONICS_FOR_KIDS_GUIDE, type GuideContent } from '@/lib/content/guides'
import { PHONICS_FOR_KIDS_EN } from '@/lib/content/english-guides'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type PhonicsForKidsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/phonics-for-kids'
const PAGE_UPDATED = '2026-12-13'

function guideFor(locale: Locale): GuideContent {
  return locale === 'en'
    ? PHONICS_FOR_KIDS_EN
    : localizeContent(PHONICS_FOR_KIDS_GUIDE, locale)
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: PhonicsForKidsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const guide = guideFor(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: LOCALES,
  })
}

export default async function PhonicsForKidsPage({ params }: PhonicsForKidsPageProps) {
  const locale = await resolveLocale(params)
  const { nav } = getDictionary(locale)
  const guide = guideFor(locale)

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
          article: { headline: guide.h1, datePublished: PAGE_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
