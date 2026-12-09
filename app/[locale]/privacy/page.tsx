import type { Metadata } from 'next'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type PrivacyPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/privacy'

export async function generateMetadata({ params }: PrivacyPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.privacy.title,
    description: meta.privacy.description,
  })
}

export default async function PrivacyPage({ params }: PrivacyPageProps) {
  const locale = await resolveLocale(params)
  const { pages, meta, nav } = getDictionary(locale)

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: meta.privacy.title,
          description: meta.privacy.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: pages.privacy.title, path: localePath(locale, PAGE_PATH) },
          ],
        })}
      />
      <PageIntro eyebrow={pages.privacy.eyebrow} title={pages.privacy.title} description={pages.privacy.updated} />
      <ul className="mt-10 space-y-4">
        {pages.privacy.points.map((point) => (
          <li key={point} className="rounded-2xl border border-border bg-card px-6 py-5 leading-7">
            {point}
          </li>
        ))}
      </ul>
    </div>
  )
}
