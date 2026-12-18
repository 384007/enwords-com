import Image from 'next/image'
import Link from 'next/link'
import { LanguageSwitcher } from '@/components/language-switcher'
import { SiteNav, type NavItem } from '@/components/site-nav'
import { HeaderAuthButton } from '@/components/auth/header-auth-button'
import { earlyEnglishPath, localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'

type SiteHeaderProps = {
  locale: Locale
  dict: Dictionary
}

export function SiteHeader({ locale, dict }: SiteHeaderProps) {
  const navItems: NavItem[] = [
    { href: localePath(locale), label: dict.nav.home },
    { href: localePath(locale, '/letters'), label: dict.nav.letters },
    { href: localePath(locale, '/words'), label: dict.nav.words },
    { href: localePath(locale, '/game'), label: dict.nav.game },
    { href: localePath(locale, '/videos'), label: dict.nav.videos },
    { href: localePath(locale, '/stories'), label: dict.nav.stories },
    { href: localePath(locale, '/parents'), label: dict.nav.parents },
    { href: earlyEnglishPath(locale), label: dict.nav.preschool },
    ...(locale === 'en' ? [] : [{ href: localePath('en'), label: dict.nav.english }]),
  ]

  return (
    <header className="ew-site-header sticky top-0 z-40 border-b border-border/80 bg-[#240049]/85 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.55)] backdrop-blur-xl">
      <div className="ew-site-header-top mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 pt-3 pb-2.5 sm:px-8">
        <Link
          href={localePath(locale)}
          aria-label="EnWords"
          className="group flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Image
            src="/icons/icon-96x96.png?v=20261214b"
            alt="EnWords"
            width={40}
            height={40}
            className="size-10 shrink-0 object-contain transition-transform duration-200 group-hover:scale-105"
          />
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight">
              <span className="text-foreground">En</span>
              <span className="text-accent">Words</span>
            </span>
            <span className="hidden truncate text-xs text-muted-foreground sm:block">{dict.common.tagline}</span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <LanguageSwitcher
            currentLocale={locale}
            label={dict.common.languageSwitch}
            names={{
              zh: dict.languages.simplified,
              'zh-hant': dict.languages.traditional,
              en: dict.languages.english,
            }}
          />
          <HeaderAuthButton locale={locale} />
        </div>
      </div>
      <div className="ew-site-header-nav mx-auto w-full max-w-6xl border-t border-border/40 px-4 py-2 sm:px-8">
        <SiteNav items={navItems} label={dict.common.mainNav} />
      </div>
    </header>
  )
}
