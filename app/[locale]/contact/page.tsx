import type { Metadata } from 'next'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'
import { SITE } from '@/lib/site'

type ContactPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/contact'

export async function generateMetadata({ params }: ContactPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.contact.title,
    description: meta.contact.description,
  })
}

export default async function ContactPage({ params }: ContactPageProps) {
  const locale = await resolveLocale(params)
  const { pages, meta, nav } = getDictionary(locale)

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: meta.contact.title,
          description: meta.contact.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: pages.contact.title, path: localePath(locale, PAGE_PATH) },
          ],
        })}
      />
      <PageIntro eyebrow={pages.contact.eyebrow} title={pages.contact.title} description={pages.contact.description} />
      <div className="mt-10 rounded-3xl border border-border bg-card p-8">
        <p className="text-sm font-semibold text-accent">{pages.contact.emailLabel}</p>
        <a
          href={`mailto:${SITE.contactEmail}`}
          className="mt-2 inline-block break-all text-2xl font-bold underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          {SITE.contactEmail}
        </a>
        <p className="mt-6 leading-7 text-muted-foreground">{pages.contact.note}</p>
      </div>
    </div>
  )
}
