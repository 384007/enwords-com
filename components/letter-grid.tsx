import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n/config'
import { format } from '@/lib/i18n/format'
import { LETTERS, letterToSlug } from '@/lib/letters'

type LetterGridProps = {
  locale: Locale
  tileLabel: string
}

export function LetterGrid({ locale, tileLabel }: LetterGridProps) {
  return (
    <ul className="grid grid-cols-4 gap-3 sm:grid-cols-7 sm:gap-4 lg:grid-cols-[repeat(13,minmax(0,1fr))]">
      {LETTERS.map((letter) => (
        <li key={letter}>
          <Link
            href={localePath(locale, `/letters/${letterToSlug(letter)}`)}
            aria-label={format(tileLabel, { letter })}
            className="group flex aspect-square flex-col items-center justify-center gap-0.5 rounded-2xl border border-border bg-card transition duration-200 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:shadow-lg hover:shadow-primary/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <span
              aria-hidden="true"
              className="text-4xl font-bold text-accent transition-colors group-hover:text-primary-foreground sm:text-5xl"
            >
              {letter}
            </span>
            <span
              aria-hidden="true"
              className="text-sm text-muted-foreground transition-colors group-hover:text-primary-foreground"
            >
              {letter.toLowerCase()}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
