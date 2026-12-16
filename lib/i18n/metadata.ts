import type { Metadata } from 'next'
import { LOCALE_META, LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { defaultShareImageAlt } from '@/lib/seo/image'
import { SITE } from '@/lib/site'

const SHARE_IMAGE_URL = '/images/og-enwords.png'

type OgImageInput = string | { url: string; width?: number; height?: number; alt?: string }
type OgVideoInput = {
  url: string
  secureUrl?: string
  type?: string
  width?: number
  height?: number
}

type PageMetadataInput = {
  locale: Locale
  path: string
  title: string | { absolute: string }
  description: string
  locales?: readonly Locale[]
  ogType?: 'website' | 'video.other'
  ogImage?: OgImageInput
  ogVideo?: OgVideoInput
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  locales = LOCALES,
  ogType = 'website',
  ogImage,
  ogVideo,
}: PageMetadataInput): Metadata {
  const canonical = localePath(locale, path)
  const pageTitle = typeof title === 'string' ? title : title.absolute
  const shareImage =
    typeof ogImage === 'string'
      ? { url: ogImage, alt: pageTitle }
      : (ogImage ?? {
          url: SHARE_IMAGE_URL,
          width: 1200,
          height: 630,
          alt: defaultShareImageAlt(locale),
        })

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
      type: ogType,
      locale: LOCALE_META[locale].ogLocale,
      alternateLocale: locales.filter((item) => item !== locale).map((item) => LOCALE_META[item].ogLocale),
      images: [shareImage],
      ...(ogVideo ? { videos: [ogVideo] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description,
      images: [shareImage.url],
    },
  }
}
