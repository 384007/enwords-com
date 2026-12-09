import { LetterGrid } from '@/components/letter-grid'
import { SectionHeading } from '@/components/section-heading'
import type { Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'

type LettersSectionProps = {
  locale: Locale
  dict: Dictionary
}

export function LettersSection({ locale, dict }: LettersSectionProps) {
  const { letters } = dict.home

  return (
    <section aria-labelledby="letters-title" className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <SectionHeading id="letters-title" eyebrow={letters.eyebrow} title={letters.title} description={letters.description} />
      <div className="mt-12">
        <LetterGrid locale={locale} tileLabel={letters.tileLabel} />
      </div>
    </section>
  )
}
