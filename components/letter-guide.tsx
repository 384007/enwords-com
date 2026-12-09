import type { LocalizedLetterGuide } from '@/lib/content/letters'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { format } from '@/lib/i18n/format'

type LetterGuideSectionProps = {
  letter: string
  guide: LocalizedLetterGuide
  copy: Dictionary['pages']['letterGuide']
}

export function LetterGuideSection({ letter, guide, copy }: LetterGuideSectionProps) {
  return (
    <section aria-labelledby="letter-guide-title" className="mt-14">
      <h2 id="letter-guide-title" className="text-2xl font-bold text-balance">
        {format(copy.title, { letter })}
      </h2>

      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-3xl border border-border bg-card p-6">
          <dt className="text-sm font-semibold text-accent">{copy.nameLabel}</dt>
          <dd className="mt-2 text-3xl font-bold">{guide.name}</dd>
        </div>
        <div className="rounded-3xl border border-border bg-card p-6">
          <dt className="text-sm font-semibold text-accent">{copy.soundLabel}</dt>
          <dd className="mt-2 text-3xl font-bold">{guide.sound}</dd>
        </div>
      </dl>

      <h3 className="mt-12 text-xl font-bold">{copy.examplesTitle}</h3>
      <ul className="mt-5 grid gap-3 sm:grid-cols-3">
        {guide.examples.map((example) => (
          <li key={example.word} className="rounded-2xl border border-border bg-card px-5 py-4">
            <p className="text-xl font-bold">{example.word}</p>
            <p className="mt-1 text-sm text-muted-foreground">{example.meaning}</p>
          </li>
        ))}
      </ul>

      <h3 className="mt-12 text-xl font-bold">{copy.tipTitle}</h3>
      <p className="mt-4 text-lg leading-8 text-muted-foreground text-pretty">{guide.tip}</p>
    </section>
  )
}
