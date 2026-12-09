import type { Metadata } from 'next'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type AboutPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/about'

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.about.title,
    description: meta.about.description,
  })
}

export default async function AboutPage({ params }: AboutPageProps) {
  const locale = await resolveLocale(params)
  const { pages, meta, nav } = getDictionary(locale)

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: meta.about.title,
          description: meta.about.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: pages.about.title, path: localePath(locale, PAGE_PATH) },
          ],
        })}
      />
      <PageIntro eyebrow={pages.about.eyebrow} title={pages.about.title} />
      <div className="mt-10 space-y-6 text-lg leading-8 text-muted-foreground text-pretty">
        {pages.about.paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </div>
  )
}
