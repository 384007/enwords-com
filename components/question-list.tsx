import Link from 'next/link'
import { localePath, type Locale } from '@/lib/i18n/config'

type QuestionListProps = {
  locale: Locale
  heading: string
  questions: { slug: string; title: string }[]
}

export function QuestionList({ locale, heading, questions }: QuestionListProps) {
  return (
    <section aria-labelledby="parent-questions-title" className="mx-auto max-w-3xl px-5 pb-20 sm:px-8">
      <h2 id="parent-questions-title" className="text-2xl font-bold">
        {heading}
      </h2>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {questions.map((question) => (
          <li key={question.slug}>
            <Link
              href={localePath(locale, `/parents/${question.slug}`)}
              className="block rounded-2xl border border-border bg-card px-5 py-4 font-semibold leading-7 transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {question.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
