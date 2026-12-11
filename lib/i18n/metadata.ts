import type { Metadata } from 'next'
import { LOCALE_META, LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { SITE } from '@/lib/site'

const SHARE_IMAGE = { url: '/images/og-enwords.png', width: 1200, height: 630, alt: 'EnWords — Free ABC English for Kids' }

type PageMetadataInput = {
  locale: Locale
  path: string
  title: string | { absolute: string }
  description: string
  locales?: readonly Locale[]
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  locales = LOCALES,
}: PageMetadataInput): Metadata {
  const canonical = localePath(locale, path)
  const pageTitle = typeof title === 'string' ? title : title.absolute

  const alternates: Metadata['alternates'] = { canonical }
  if (locales.length > 1) {
    const languages: Record<string, string> = Object.fromEntries(
      locales.map((item) => [LOCALE_META[item].hreflang, localePath(item, path)]),
    )
    const fallbackLocale = locales.includes('en') ? 'en' : locales[0]
    languages['x-default'] = localePath(fallbackLocale, path)
    alternates.languages = languages
  }

  return {
    title,
    description,
    alternates,
    openGraph: {
      title: pageTitle,
      description,
      url: canonical,
      siteName: SITE.name,
      type: 'website',
      locale: LOCALE_META[locale].ogLocale,
      alternateLocale: locales.filter((item) => item !== locale).map((item) => LOCALE_META[item].ogLocale),
      images: [SHARE_IMAGE],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: [SHARE_IMAGE.url],
    },
  }
}
