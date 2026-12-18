'use client'

import { Check, ChevronDown, Globe } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LOCALE_META, type Locale } from '@/lib/i18n/config'
import { cn } from '@/lib/utils'

const LOCALE_PREFIX_PATTERN = /^\/(zh-hant|zh|en)(?=\/|$)/

const DROPDOWN_LOCALES: readonly { locale: Locale; code: 'EN' | 'CN' | 'TW'; nativeName: string }[] = [
  { locale: 'en', code: 'EN', nativeName: 'English' },
  { locale: 'zh', code: 'CN', nativeName: '简体中文' },
  { locale: 'zh-hant', code: 'TW', nativeName: '繁體中文' },
]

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
  names?: Record<Locale, string>
}

export function LanguageSwitcher({ currentLocale, label }: LanguageSwitcherProps) {
  const pathname = usePathname()
  const pathWithinSite = pathname.replace(LOCALE_PREFIX_PATTERN, '')
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  const currentItem = DROPDOWN_LOCALES.find((item) => item.locale === currentLocale) ?? DROPDOWN_LOCALES[0]

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <nav ref={containerRef} aria-label={label} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${label}: ${currentItem.code} ${currentItem.nativeName}`}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border/90 bg-card/90 px-3 text-sm font-semibold text-foreground shadow-sm transition hover:border-accent hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-3.5"
      >
        <Globe aria-hidden="true" className="size-4 text-accent" />
        <span className="font-bold tracking-wide">{currentItem.code}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn('size-3.5 text-muted-foreground transition-transform duration-150', open && 'rotate-180')}
        />
      </button>

      <ul
        role="menu"
        aria-label={label}
        className={cn(
          'absolute right-0 z-50 mt-2 w-44 origin-top-right overflow-hidden rounded-2xl border border-border/90 bg-gradient-to-b from-[#3b0470] to-[#240049] p-1.5 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.75)] transition duration-150',
          open ? 'pointer-events-auto scale-100 opacity-100' : 'pointer-events-none scale-95 opacity-0',
        )}
      >
        {DROPDOWN_LOCALES.map((item) => {
          const active = item.locale === currentLocale
          const targetPath = mapPathForLocale(pathWithinSite, item.locale)
          return (
            <li key={item.locale} role="none">
              <Link
                role="menuitem"
                href={`${LOCALE_META[item.locale].path}${targetPath}`}
                hrefLang={LOCALE_META[item.locale].htmlLang}
                aria-current={active ? 'page' : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                  active
                    ? 'bg-accent text-accent-foreground'
                    : 'text-foreground/90 hover:bg-surface-elevated hover:text-accent',
                )}
              >
                <span className="flex items-center gap-2">
                  <span
                    className={cn(
                      'inline-flex w-7 justify-center rounded-md px-1 py-0.5 text-[11px] font-bold',
                      active ? 'bg-accent-foreground/15 text-accent-foreground' : 'bg-background/70 text-accent',
                    )}
                  >
                    {item.code}
                  </span>
                  <span>{item.nativeName}</span>
                </span>
                {active && <Check aria-hidden="true" className="size-3.5 shrink-0" />}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
