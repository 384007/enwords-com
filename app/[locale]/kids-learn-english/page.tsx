import type { Metadata } from 'next'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { CONTENT_UPDATED, KIDS_LEARN_ENGLISH_GUIDE, type GuideContent } from '@/lib/content/guides'
import { KIDS_LEARN_ENGLISH_EN } from '@/lib/content/english-guides'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type KidsLearnEnglishPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/kids-learn-english'

function guideFor(locale: Locale): GuideContent {
  return locale === 'en' ? KIDS_LEARN_ENGLISH_EN : localizeContent(KIDS_LEARN_ENGLISH_GUIDE, locale)
}

function variantsFor(locale: Locale): readonly Locale[] {
  return locale === 'en' ? ['en'] : CHINESE_LOCALES
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: KidsLearnEnglishPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const guide = guideFor(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: variantsFor(locale),
  })
}

export default async function KidsLearnEnglishPage({ params }: KidsLearnEnglishPageProps) {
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
          article: { headline: guide.h1, datePublished: CONTENT_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
