import Link from 'next/link'
import { earlyEnglishPath, localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { SOCIAL_LINKS } from '@/lib/site'

const linkClass =
  'rounded text-sm text-foreground/85 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

type SiteFooterProps = {
  locale: Locale
  dict: Dictionary
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const { footer } = dict

  const learnLinks = [
    { href: localePath(locale, '/letters'), label: footer.learnLetters },
    { href: localePath(locale, '/words'), label: footer.learnWords },
    { href: localePath(locale, '/videos'), label: footer.learnVideos },
    { href: localePath(locale, '/stories'), label: footer.learnStories },
    { href: localePath(locale, '/parents'), label: footer.learnParents },
    { href: earlyEnglishPath(locale), label: footer.learnPreschool },
  ]

  const siteLinks = [
    { href: localePath(locale, '/about'), label: footer.about },
    { href: localePath(locale, '/contact'), label: footer.contact },
    { href: localePath(locale, '/privacy'), label: footer.privacy },
    { href: localePath(locale, '/disclosure'), label: footer.disclosure },
  ]

  return (
    <footer className="mt-24 border-t border-border bg-card/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="text-lg font-bold">{dict.siteName}</p>
          <p className="mt-3 max-w-sm text-sm leading-7 text-muted-foreground">{footer.description}</p>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{footer.regions}</p>
        </div>

        <nav aria-label={footer.learnTitle}>
          <p className="text-sm font-semibold text-muted-foreground">{footer.learnTitle}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {learnLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={footer.siteTitle}>
          <p className="text-sm font-semibold text-muted-foreground">{footer.siteTitle}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {siteLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={footer.followTitle}>
          <p className="text-sm font-semibold text-muted-foreground">{footer.followTitle}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {SOCIAL_LINKS.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-5 py-6 text-sm text-muted-foreground sm:px-8">{footer.copyright}</p>
      </div>
    </footer>
  )
}
