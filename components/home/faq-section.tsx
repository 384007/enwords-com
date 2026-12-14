import { SectionHeading } from '@/components/section-heading'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'

type HomeFaqSectionProps = {
  dict: Dictionary
}

export function HomeFaqSection({ dict }: HomeFaqSectionProps) {
  const { faq } = dict.home

  return (
    <section aria-labelledby="home-faq-title" className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
        <SectionHeading id="home-faq-title" eyebrow={faq.eyebrow} title={faq.title} description={faq.description} />
        <div className="mt-10 grid gap-4 md:grid-cols-2">
          {faq.items.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
