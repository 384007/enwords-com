import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { GuideContent } from '@/lib/content/guides'

type GuideArticleProps = {
  guide: GuideContent
  locale: Locale
}

export function GuideArticle({ guide, locale }: GuideArticleProps) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
      <header>
        <p className="text-sm font-semibold text-accent">{guide.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">{guide.h1}</h1>
        <p className="mt-6 rounded-3xl border border-border bg-card p-6 text-lg leading-8 text-pretty">{guide.summary}</p>
      </header>

      <div className="mt-14 space-y-14">
        {guide.sections.map((section, index) => (
          <section key={section.heading} aria-labelledby={`guide-section-${index}`}>
            <h2 id={`guide-section-${index}`} className="text-2xl font-bold text-balance">
              {section.heading}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-lg leading-8 text-muted-foreground text-pretty">
                {paragraph}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-5 space-y-3">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-lg leading-8 text-muted-foreground text-pretty">
                    <span aria-hidden="true" className="mt-3.5 size-2 shrink-0 rounded-full bg-accent" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {guide.faq.length > 0 && (
      <section aria-labelledby="guide-faq" className="mt-16">
        <h2 id="guide-faq" className="text-2xl font-bold">
          {guide.faqHeading}
        </h2>
        <div className="mt-6 space-y-4">
          {guide.faq.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
      )}

      <nav aria-labelledby="guide-related" className="mt-16 border-t border-border pt-10">
        <h2 id="guide-related" className="text-xl font-bold">
          {guide.relatedHeading}
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {guide.related.map((link) => (
            <li key={link.path}>
              <Link
                href={localePath(locale, link.path)}
                className="block rounded-2xl border border-border px-5 py-4 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-12 text-sm text-muted-foreground">{guide.updatedLabel}</p>
    </article>
  )
}
