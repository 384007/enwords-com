import Link from 'next/link'
import { earlyEnglishPath, localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { SOCIAL_LINKS } from '@/lib/site'

const linkClass =
  'rounded text-sm text-foreground/85 transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'

/** Inline brand icons (24x24, fill currentColor) keyed by SOCIAL_LINKS label.
 *  Inline SVG avoids external icon assets and CSP issues. */
const SOCIAL_ICON_PATHS: Record<string, string> = {
  YouTube:
    'M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z',
  Instagram:
    'M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.228-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.422-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 1 0 0-12.324zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405a1.441 1.441 0 0 1-2.88 0 1.44 1.44 0 0 1 2.88 0z',
  TikTok:
    'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z',
  X: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  Facebook:
    'M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z',
  Pinterest:
    'M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z',
}

type SiteFooterProps = {
  locale: Locale
  dict: Dictionary
}

export function SiteFooter({ locale, dict }: SiteFooterProps) {
  const { footer } = dict

  const learnLinks = [
    { href: localePath(locale, '/letters'), label: footer.learnLetters },
    { href: localePath(locale, '/words'), label: footer.learnWords },
    { href: localePath(locale, '/game'), label: footer.learnGame },
    { href: localePath(locale, '/videos'), label: footer.learnVideos },
    { href: localePath(locale, '/stories'), label: footer.learnStories },
    { href: localePath(locale, '/parents'), label: footer.learnParents },
    { href: earlyEnglishPath(locale), label: footer.learnPreschool },
    { href: localePath(locale, '/kids-learn-english'), label: footer.learnKidsEnglish },
    { href: localePath(locale, '/children-english-learning'), label: footer.learnChildrenLearning },
    { href: localePath(locale, '/children-english-enlightenment'), label: footer.learnChildrenEnlightenment },
    { href: localePath(locale, '/children-english-textbooks'), label: footer.learnTextbooks },
    { href: localePath(locale, '/children-english-cartoons'), label: footer.learnCartoons },
    { href: localePath(locale, '/kids-english-learning-methods'), label: footer.learnMethods },
    { href: localePath(locale, '/age-guide'), label: footer.learnAgeGuide },
    { href: localePath(locale, '/printable-flashcards'), label: footer.learnFlashcards },
    { href: localePath(locale, '/free-resources'), label: footer.learnFreeResources },
    { href: localePath(locale, '/kids-english-songs'), label: footer.learnSongs },
    { href: localePath(locale, '/phonics-for-kids'), label: footer.learnPhonics },
    { href: localePath(locale, '/sight-words-for-kids'), label: footer.learnSightWords },
    { href: localePath(locale, '/english-listening-for-kids'), label: footer.learnListening },
    { href: localePath(locale, '/cvc-words-for-kids'), label: footer.learnCvcWords },
    { href: localePath(locale, '/english-games-for-kids'), label: footer.learnEnglishGames },
    { href: localePath(locale, '/christmas-songs-for-kids'), label: footer.learnChristmasSongs },
    { href: localePath(locale, '/phonics-song-for-kids'), label: footer.learnPhonicsSong },
    { href: localePath(locale, '/english-stories-for-kids'), label: footer.learnEnglishStories },
    { href: localePath(locale, '/phonics-games-for-kids'), label: footer.learnPhonicsGames },
    { href: localePath(locale, '/abc-tracing-for-kids'), label: footer.learnAbcTracing },
    { href: localePath(locale, '/phonics-books-for-kids'), label: footer.learnPhonicsBooks },
    { href: localePath(locale, '/spelling-games-for-kids'), label: footer.learnSpellingGames },
    { href: localePath(locale, '/phonics-videos-for-kids'), label: footer.learnPhonicsVideos },
    { href: localePath(locale, '/english-picture-books-for-kids'), label: footer.learnPictureBooks },
    { href: localePath(locale, '/abc-song-for-kids'), label: footer.learnAbcSong },
    { href: localePath(locale, '/letter-sounds-for-kids'), label: footer.learnLetterSounds },
    { href: localePath(locale, '/phonics-for-kindergarten'), label: footer.learnPhonicsKindergarten },
    { href: localePath(locale, '/english-for-age-3-4'), label: footer.learnAge34 },
    { href: localePath(locale, '/english-for-age-4-5'), label: footer.learnAge45 },
    { href: localePath(locale, '/english-for-age-5-6'), label: footer.learnAge56 },
    { href: localePath(locale, '/faq'), label: footer.learnFaq },
    { href: localePath(locale, '/first-300-english-words'), label: footer.learnFirst300 },
    { href: localePath(locale, '/english-learning-tools-comparison'), label: footer.learnToolsComparison },
    { href: localePath(locale, '/graded-readers-comparison'), label: footer.learnGradedReaders },
    { href: localePath(locale, '/parent-child-english-phrases'), label: footer.learnParentPhrases },
    { href: localePath(locale, '/english-for-age-6-plus'), label: footer.learnAge6Plus },
    { href: localePath(locale, '/enwords-vs-other-platforms'), label: footer.learnEnwordsComparison },
    // Learn-Chinese & English-words hub pages exist in English only.
    ...(locale === 'en'
      ? [
          { href: localePath(locale, '/english-words-for-kids'), label: 'English words for kids' },
          { href: localePath(locale, '/kids-learn-chinese'), label: 'Kids learn Chinese' },
          { href: localePath(locale, '/chinese-words-for-kids'), label: 'Chinese words for kids' },
          { href: localePath(locale, '/pinyin-for-kids'), label: 'Pinyin for kids' },
          { href: localePath(locale, '/chinese-flashcards-for-kids'), label: 'Chinese flashcards for kids' },
          { href: localePath(locale, '/mandarin-for-kids'), label: 'Mandarin for kids' },
          { href: localePath(locale, '/chinese-songs-for-kids'), label: 'Chinese songs for kids' },
          { href: localePath(locale, '/chinese-numbers-for-kids'), label: 'Chinese numbers for kids' },
          { href: localePath(locale, '/chinese-animals-for-kids'), label: 'Chinese animals for kids' },
        ]
      : []),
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
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {SOCIAL_LINKS.map((item) => (
              <li key={item.url}>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground/80 transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="18"
                    height="18"
                    fill="currentColor"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d={SOCIAL_ICON_PATHS[item.label]} />
                  </svg>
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
