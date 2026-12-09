import { Baby, GraduationCap, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { SectionHeading } from '@/components/section-heading'
import { earlyEnglishPath, localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'

const AGE_GROUP_ICONS: readonly LucideIcon[] = [Baby, GraduationCap]

type PreschoolSectionProps = {
  locale: Locale
  dict: Dictionary
}

export function PreschoolSection({ locale, dict }: PreschoolSectionProps) {
  const { preschool } = dict.home

  return (
    <section aria-labelledby="preschool-title" className="border-t border-border bg-card/30">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading id="preschool-title" eyebrow={preschool.eyebrow} title={preschool.title} description={preschool.description} />
          <Link
            href={earlyEnglishPath(locale)}
            className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {preschool.cta}
          </Link>
        </div>

        <ul className="mt-12 grid gap-5 md:grid-cols-2">
          {preschool.groups.map((group, index) => {
            const Icon = AGE_GROUP_ICONS[index]
            const groupHref =
              locale === 'en' && index === 0
                ? localePath(locale, '/toddler-english')
                : earlyEnglishPath(locale)

            return (
              <li key={group.age}>
                <Link
                  href={groupHref}
                  className="group flex h-full items-start gap-6 rounded-3xl border border-border bg-background p-7 transition duration-200 hover:-translate-y-1 hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-accent text-accent-foreground">
                    <Icon aria-hidden="true" className="size-7" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-accent">{group.age}</p>
                    <h3 className="mt-1 text-xl font-bold text-balance">{group.title}</h3>
                    <p className="mt-3 leading-7 text-muted-foreground text-pretty">{group.description}</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
