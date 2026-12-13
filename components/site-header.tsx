import Image from 'next/image'
import Link from 'next/link'
import { LanguageSwitcher } from '@/components/language-switcher'
import { SiteNav, type NavItem } from '@/components/site-nav'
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
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 pt-3 pb-2 sm:px-8">
        <Link
          href={localePath(locale)}
          className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Image
            src="/icons/icon-96x96.png?v=20261214b"
            alt=""
            width={40}
            height={40}
            aria-hidden="true"
            className="size-10 shrink-0 object-contain"
          />
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold">
              <span className="text-foreground">En</span>
              <span className="text-accent">Words</span>
            </span>
            <span className="text-xs text-muted-foreground">{dict.common.tagline}</span>
          </span>
        </Link>
        <LanguageSwitcher
          currentLocale={locale}
          label={dict.common.languageSwitch}
          names={{
            zh: dict.languages.simplified,
            'zh-hant': dict.languages.traditional,
            en: dict.languages.english,
          }}
        />
      </div>
      <div className="mx-auto w-full max-w-6xl px-5 pb-3 sm:px-8">
        <SiteNav items={navItems} label={dict.common.mainNav} />
      </div>
    </header>
  )
}
