import type { Metadata } from 'next'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type DisclosurePageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/disclosure'

export async function generateMetadata({ params }: DisclosurePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.disclosure.title,
    description: meta.disclosure.description,
  })
}

export default async function DisclosurePage({ params }: DisclosurePageProps) {
  const locale = await resolveLocale(params)
  const { pages, meta, nav } = getDictionary(locale)

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: meta.disclosure.title,
          description: meta.disclosure.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: pages.disclosure.title, path: localePath(locale, PAGE_PATH) },
          ],
        })}
      />
      <PageIntro eyebrow={pages.disclosure.eyebrow} title={pages.disclosure.title} />
      <ul className="mt-10 space-y-4">
        {pages.disclosure.points.map((point) => (
          <li key={point} className="rounded-2xl border border-border bg-card px-6 py-5 leading-7">
            {point}
          </li>
        ))}
      </ul>
    </div>
  )
}
