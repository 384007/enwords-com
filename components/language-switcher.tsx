'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LOCALE_META, LOCALES, type Locale } from '@/lib/i18n/config'
import { cn } from '@/lib/utils'

const LOCALE_PREFIX_PATTERN = /^\/(zh-hant|zh|en)(?=\/|$)/

function mapPathForLocale(pathWithinSite: string, targetLocale: Locale): string {
  const cleanPath = pathWithinSite.replace(/\/+$/, '')

  if (targetLocale === 'en') {
    if (cleanPath === '/early-english') return '/preschool-english'
    if (cleanPath.startsWith('/stories/')) return '/stories'
    return cleanPath
  }

  if (cleanPath === '/toddler-english' || cleanPath === '/preschool-english') {
    return '/early-english'
  }

  if (targetLocale !== 'zh' && cleanPath === '/parents/teach-english-words') {
    return '/parents'
  }

  return cleanPath
}

type LanguageSwitcherProps = {
  currentLocale: Locale
  label: string
  names: Record<Locale, string>
}

export function LanguageSwitcher({ currentLocale, label, names }: LanguageSwitcherProps) {
  const pathname = usePathname()
  const pathWithinSite = pathname.replace(LOCALE_PREFIX_PATTERN, '')

  return (
    <nav aria-label={label}>
      <ul className="flex rounded-full border border-border bg-card p-1 text-sm font-semibold">
        {LOCALES.map((locale) => {
          const active = locale === currentLocale
          const targetPath = mapPathForLocale(pathWithinSite, locale)
          return (
            <li key={locale}>
              <Link
                href={`${LOCALE_META[locale].path}${targetPath}`}
                hrefLang={LOCALE_META[locale].htmlLang}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'block rounded-full px-3 py-1.5 whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  active ? 'bg-accent text-accent-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {names[locale]}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
