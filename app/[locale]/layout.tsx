import '@fontsource-variable/fredoka'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import '../globals.css'
import { JsonLd } from '@/components/json-ld'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { AuthProvider } from '@/components/auth/auth-context'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { LOCALE_META, LOCALES } from '@/lib/i18n/config'
import { siteGraph } from '@/lib/seo/schema'
import { defaultShareImageAlt } from '@/lib/seo/image'
import { SITE } from '@/lib/site'

type LocaleLayoutProps = {
  children: ReactNode
  params: Promise<{ locale: string }>
}

export const dynamicParams = false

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
      icon: [
        { url: '/icon.svg?v=20261214b', type: 'image/svg+xml' },
        { url: '/icons/favicon-16x16.png?v=20261214b', sizes: '16x16', type: 'image/png' },
        { url: '/icons/favicon-32x32.png?v=20261214b', sizes: '32x32', type: 'image/png' },
        { url: '/icons/favicon-48x48.png?v=20261214b', sizes: '48x48', type: 'image/png' },
        { url: '/icons/icon-96x96.png?v=20261214b', sizes: '96x96', type: 'image/png' },
        { url: '/icons/icon-192x192.png?v=20261214b', sizes: '192x192', type: 'image/png' },
        { url: '/icons/icon-512x512.png?v=20261214b', sizes: '512x512', type: 'image/png' },
      ],
      shortcut: '/favicon.ico?v=20261214b',
      apple: [
        { url: '/icons/apple-touch-icon-120x120.png?v=20261214b', sizes: '120x120', type: 'image/png' },
        { url: '/icons/apple-touch-icon-152x152.png?v=20261214b', sizes: '152x152', type: 'image/png' },
        { url: '/icons/apple-touch-icon-167x167.png?v=20261214b', sizes: '167x167', type: 'image/png' },
        { url: '/apple-icon.png?v=20261214b', sizes: '180x180', type: 'image/png' },
      ],
      other: [{ rel: 'mask-icon', url: '/safari-pinned-tab.svg?v=20261214b', color: '#8A00F6' }],
    },
    manifest: '/manifest.webmanifest',
    other: {
      'msapplication-TileColor': '#240049',
    },
    openGraph: {
      siteName,
      locale: LOCALE_META[locale].ogLocale,
      type: 'website',
      images: [
        {
          url: '/images/og-enwords.png',
          width: 1200,
          height: 630,
          alt: defaultShareImageAlt(locale),
        },
      ],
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

  return (
    <html lang={LOCALE_META[locale].htmlLang} className="bg-background">
      <body className="flex min-h-screen flex-col font-sans text-foreground antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:font-semibold focus:text-accent-foreground"
        >
          {dict.common.skipToContent}
        </a>
        <AuthProvider locale={locale}>
          <SiteHeader locale={locale} dict={dict} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} dict={dict} />
        </AuthProvider>
        <JsonLd data={siteGraph(locale, dict.meta.home.description)} />
      </body>
    </html>
  )
}
