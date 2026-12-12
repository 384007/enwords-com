import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { PageIntro } from '@/components/page-intro'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'
import { CONTACT_EMAIL } from '@/lib/site'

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
      <p className="mt-10 text-lg">
        {pages.contact.emailTitle}:{' '}
        <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-accent underline-offset-4 hover:underline">
          {CONTACT_EMAIL}
        </a>
      </p>
      <ul className="mt-6 space-y-3 text-lg">
        <li>
          <Link href={localePath(locale, '/age-guide')} className="font-semibold text-accent underline-offset-4 hover:underline">
            {pages.about.linkLabels.ageGuide}
          </Link>
        </li>
        <li>
          <Link href={localePath(locale, '/letters')} className="font-semibold text-accent underline-offset-4 hover:underline">
            {pages.about.linkLabels.letters}
          </Link>
        </li>
        <li>
          <Link href={localePath(locale, '/contact')} className="font-semibold text-accent underline-offset-4 hover:underline">
            {pages.about.linkLabels.contact}
          </Link>
        </li>
      </ul>
    </div>
  )
}
