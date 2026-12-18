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
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-gradient-to-r from-primary/25 via-accent/15 to-primary/25 blur-3xl"
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-card/90 px-4 py-1.5 text-sm font-semibold text-accent shadow-sm backdrop-blur">
            {hero.chip}
          </p>

          <h1 id="hero-title" className="mt-6 text-5xl leading-[1.12] font-bold text-balance sm:text-6xl">
            {hero.titleStart}
            <span className="bg-gradient-to-r from-accent via-accent-light to-accent bg-clip-text text-transparent">
              {hero.titleHighlight}
            </span>
            {hero.titleEnd}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground text-pretty">{hero.lead}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link
              href={localePath(locale, '/letters/a')}
              className="ew-btn-primary"
            >
              {hero.primaryCta}
              <ArrowRight aria-hidden="true" className="size-5" />
            </Link>
            <Link
              href={localePath(locale, '/letters')}
              className="ew-btn-secondary backdrop-blur"
            >
              {hero.secondaryCta}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-2.5">
            {hero.trust.map((point) => (
              <li
                key={point}
                className="rounded-full border border-border/70 bg-card/80 px-3.5 py-1.5 text-sm text-muted-foreground backdrop-blur"
              >
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 rounded-full bg-gradient-to-tr from-primary/35 via-accent/20 to-primary/25 blur-3xl"
          />
          <Image
            src="/images/hero.webp"
            alt={hero.imageAlt}
            width={1024}
            height={1024}
            priority
            sizes="(min-width: 1024px) 480px, 90vw"
            className="animate-float-soft relative h-auto w-full drop-shadow-[0_24px_48px_rgba(16,0,34,0.65)]"
          />
        </div>
      </div>
    </section>
  )
}
