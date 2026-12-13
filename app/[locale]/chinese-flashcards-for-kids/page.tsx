import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { CHINESE_FLASHCARDS_FOR_KIDS_EN } from '@/lib/content/chinese-guides-en'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type PageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/chinese-flashcards-for-kids'
const PAGE_UPDATED = '2026-12-13'

export function generateStaticParams() {
  return [{ locale: 'en' }]
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  if (locale !== 'en') return {}

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: CHINESE_FLASHCARDS_FOR_KIDS_EN.meta.title,
    description: CHINESE_FLASHCARDS_FOR_KIDS_EN.meta.description,
    locales: ['en'],
  })
}

export default async function ChineseFlashcardsForKidsPage({ params }: PageProps) {
  const locale = await resolveLocale(params)
  if (locale !== 'en') notFound()

  const { nav } = getDictionary(locale)
  const guide = CHINESE_FLASHCARDS_FOR_KIDS_EN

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
