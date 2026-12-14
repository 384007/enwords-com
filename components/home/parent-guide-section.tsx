import { BookOpen, Clock3, Languages, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'

const GUIDE_ICONS: readonly LucideIcon[] = [BookOpen, Clock3, Languages]

// Each card links to the specific guide it describes (same order as
// dict.home.parentGuides.cards), not the generic /parents index.
const GUIDE_HREFS = ['/kids-learn-english', '/kids-english-learning-methods', '/children-english-enlightenment'] as const

// Hub pages linked under the cards (same order as dict moreLabels).
const MORE_HREFS = [
  '/english-for-age-3-4',
  '/english-for-age-4-5',
  '/english-for-age-5-6',
  '/phonics-for-kids',
  '/faq',
  '/first-300-english-words',
  '/children-english-learning',
  '/children-english-textbooks',
  '/children-english-cartoons',
] as const

type ParentGuideSectionProps = {
  locale: Locale
  dict: Dictionary
}

export function ParentGuideSection({ locale, dict }: ParentGuideSectionProps) {
  const { parentGuides } = dict.home

  return (
    <section aria-labelledby="parent-guide-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            id="parent-guide-title"
            eyebrow={parentGuides.eyebrow}
            title={parentGuides.title}
            description={parentGuides.description}
          />
          <Link
            href={localePath(locale, '/parents')}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {parentGuides.cta}
          </Link>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-3">
          {parentGuides.cards.map((card, index) => {
            const Icon = GUIDE_ICONS[index]
            return (
              <li key={card.title}>
                <Link
                  href={localePath(locale, GUIDE_HREFS[index] ?? '/parents')}
                  className="group flex h-full flex-col gap-5 rounded-3xl border border-border bg-card p-7 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-foreground">
                    <Icon aria-hidden="true" className="size-6" />
                  </span>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-balance">{card.title}</h3>
                    <p className="mt-3 leading-7 text-muted-foreground text-pretty">{card.description}</p>
                  </div>
                  <span className="text-sm font-semibold text-accent group-hover:underline">{parentGuides.cardCta}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        <nav aria-label={parentGuides.moreTitle} className="mt-10">
          <p className="text-sm font-semibold text-muted-foreground">{parentGuides.moreTitle}</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {parentGuides.moreLabels.map((label, index) => (
              <li key={label}>
                <Link
                  href={localePath(locale, MORE_HREFS[index] ?? '/parents')}
                  className="block rounded-full border border-border bg-card px-5 py-2.5 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  )
}
