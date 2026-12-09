import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'

type HeroSectionProps = {
  locale: Locale
  dict: Dictionary
}

export function HeroSection({ locale, dict }: HeroSectionProps) {
  const { hero } = dict.home

  return (
    <section aria-labelledby="hero-title" className="overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
        <div>
          <p className="inline-flex rounded-full border border-border bg-card px-4 py-1.5 text-sm font-semibold text-accent">
            {hero.chip}
          </p>

          <h1 id="hero-title" className="mt-6 text-5xl leading-[1.12] font-bold text-balance sm:text-6xl">
            {hero.titleStart}
            <span className="text-accent">{hero.titleHighlight}</span>
            {hero.titleEnd}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground text-pretty">{hero.lead}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href={localePath(locale, '/letters/a')}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3.5 text-base font-bold text-primary-foreground shadow-lg shadow-primary/30 transition hover:-translate-y-0.5 hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {hero.primaryCta}
              <ArrowRight aria-hidden="true" className="size-5" />
            </Link>
            <Link
              href={localePath(locale, '/letters')}
              className="inline-flex items-center justify-center rounded-full border border-border bg-card/60 px-7 py-3.5 text-base font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {hero.secondaryCta}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-2.5">
            {hero.trust.map((point) => (
              <li key={point} className="rounded-full bg-card px-3.5 py-1.5 text-sm text-muted-foreground">
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="mx-auto w-full max-w-md lg:max-w-none">
          <Image
            src="/images/hero.webp"
            alt={hero.imageAlt}
            width={1024}
            height={1024}
            priority
            sizes="(min-width: 1024px) 480px, 90vw"
            className="animate-float-soft h-auto w-full"
          />
        </div>
      </div>
    </section>
  )
}
