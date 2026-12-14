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
const PAGE_UPDATED = '2026-12-14'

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
          webPageType: 'AboutPage',
          dateModified: PAGE_UPDATED,
          webPageAboutOrganization: true,
        })}
      />
      <PageIntro eyebrow={pages.about.eyebrow} title={pages.about.title} />
      <div className="mt-12 space-y-10">
        {pages.about.sections.map((section, index) => (
          <section key={section.heading} aria-labelledby={`about-section-${index}`} className="space-y-4">
            <h2 id={`about-section-${index}`} className="text-2xl font-bold text-balance">
              {section.heading}
            </h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-lg leading-8 text-muted-foreground text-pretty">
                {paragraph}
              </p>
            ))}
          </section>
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
          <Link href={localePath(locale, '/contact')} className="font-semibold text-accent underline-offset-4 hover:underline">
            {pages.about.linkLabels.contact}
          </Link>
        </li>
        <li>
          <Link href={localePath(locale, '/disclosure')} className="font-semibold text-accent underline-offset-4 hover:underline">
            {pages.about.linkLabels.disclosure}
          </Link>
        </li>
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
      </ul>
      <p className="mt-12 text-sm text-muted-foreground">{pages.about.updated}</p>
    </div>
  )
}
