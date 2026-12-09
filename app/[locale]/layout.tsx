import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Fredoka, Noto_Sans_SC, Noto_Sans_TC } from 'next/font/google'
import type { ReactNode } from 'react'
import '../globals.css'
import { JsonLd } from '@/components/json-ld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { LOCALE_META, LOCALES } from '@/lib/i18n/config'
import { siteGraph } from '@/lib/seo/schema'
import { SITE } from '@/lib/site'

const fredoka = Fredoka({
  subsets: ['latin'],
  variable: '--font-fredoka',
  weight: ['400', '500', '600', '700'],
  display: 'swap',
})

const notoSansSC = Noto_Sans_SC({
  variable: '--font-noto-cjk',
  weight: ['400', '500', '700'],
  preload: false,
  display: 'swap',
})

const notoSansTC = Noto_Sans_TC({
  variable: '--font-noto-cjk',
  weight: ['400', '500', '700'],
  preload: false,
  display: 'swap',
})

type LocaleLayoutProps = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { siteName, meta } = getDictionary(locale)

  return {
    metadataBase: new URL(SITE.url),
    title: {
      default: meta.home.title,
      template: `%s | ${siteName}`,
    },
    description: meta.home.description,
    applicationName: siteName,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
    icons: {
      icon: '/icon.svg',
      apple: '/apple-icon.png',
    },
    openGraph: {
      siteName,
      locale: LOCALE_META[locale].ogLocale,
      type: 'website',
    },
  }
}

export const viewport: Viewport = {
  themeColor: '#240049',
  colorScheme: 'dark',
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const cjkFontClass =
    locale === 'zh' ? notoSansSC.variable : locale === 'zh-hant' ? notoSansTC.variable : ''

  return (
    <html
      lang={LOCALE_META[locale].htmlLang}
      className={`${fredoka.variable} ${cjkFontClass} bg-background`.trim()}
    >
      <body className="flex min-h-screen flex-col font-sans text-foreground antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-accent-foreground"
        >
          {dict.common.skipToContent}
        </a>
        <SiteHeader locale={locale} dict={dict} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter locale={locale} dict={dict} />
        <JsonLd data={siteGraph(locale, dict.meta.home.description)} />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
