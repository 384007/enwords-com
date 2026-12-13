import { LOCALE_META, localePath, type Locale } from '@/lib/i18n/config'
import { CONTACT_EMAIL, SITE, SOCIAL_LINKS } from '@/lib/site'

const SCHEMA_CONTEXT = 'https://schema.org'
const ORGANIZATION_ID = `${SITE.url}/#organization`
const WEBSITE_ID = `${SITE.url}/#website`
const DEFAULT_IMAGE = `${SITE.url}/images/og-enwords.png`

/** The whole site is built for ages 2–6, zero-base early learning, free. */
const CHILD_AUDIENCE = {
  '@type': 'EducationalAudience',
  educationalRole: 'student',
  suggestedMinAge: 2,
  suggestedMaxAge: 6,
}

export type BreadcrumbCrumb = { name: string; path: string }
export type FaqEntry = { question: string; answer: string }

export function absoluteUrl(path: string) {
  return `${SITE.url}${path}`
}

export function pageUrl(locale: Locale, path: string) {
  return absoluteUrl(localePath(locale, path))
}

export function siteGraph(locale: Locale, description: string) {
  return {
    '@context': SCHEMA_CONTEXT,
    '@graph': [
      {
        '@type': 'EducationalOrganization',
        '@id': ORGANIZATION_ID,
        name: SITE.name,
        url: SITE.url,
        logo: absoluteUrl('/icon.png'),
        description,
        email: CONTACT_EMAIL,
        sameAs: SOCIAL_LINKS.map((link) => link.url),
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        name: SITE.name,
        url: pageUrl(locale, ''),
        description,
        inLanguage: LOCALE_META[locale].htmlLang,
        isAccessibleForFree: true,
        audience: CHILD_AUDIENCE,
        publisher: { '@id': ORGANIZATION_ID },
      },
    ],
  }
}

type PageGraphInput = {
  locale: Locale
  path: string
  name: string
  description: string
  crumbs: BreadcrumbCrumb[]
  faq?: FaqEntry[]
  article?: { headline: string; datePublished: string; image?: string }
  /** When set, the page also carries a LearningResource node of this type. */
  learningResourceType?: string
  extraNodes?: Record<string, unknown>[]
}

export function pageGraph({
  locale,
  path,
  name,
  description,
  crumbs,
  faq,
  article,
  learningResourceType,
  extraNodes,
}: PageGraphInput) {
  const url = pageUrl(locale, path)
  const inLanguage = LOCALE_META[locale].htmlLang
  const webPageId = `${url}#webpage`
  const breadcrumbId = `${url}#breadcrumb`

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': webPageId,
      url,
      name,
      description,
      inLanguage,
      isPartOf: { '@id': WEBSITE_ID },
      breadcrumb: { '@id': breadcrumbId },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: absoluteUrl(crumb.path),
      })),
    },
  ]

  if (faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      inLanguage,
      mainEntity: faq.map((entry) => ({
        '@type': 'Question',
        name: entry.question,
        acceptedAnswer: { '@type': 'Answer', text: entry.answer },
      })),
    })
  }

  if (article) {
    graph.push({
      '@type': 'Article',
      '@id': `${url}#article`,
      headline: article.headline,
      description,
      image: article.image ?? DEFAULT_IMAGE,
      inLanguage,
      datePublished: article.datePublished,
      dateModified: article.datePublished,
      author: { '@id': ORGANIZATION_ID },
      publisher: { '@id': ORGANIZATION_ID },
      mainEntityOfPage: { '@id': webPageId },
    })
  }

  if (learningResourceType) {
    graph.push(learningResourceNode({ locale, path, name, description, learningResourceType }))
  }

  if (extraNodes) graph.push(...extraNodes)

  return { '@context': SCHEMA_CONTEXT, '@graph': graph }
}

type LearningResourceInput = {
  locale: Locale
  path: string
  name: string
  description: string
  learningResourceType: string
}

export function learningResourceNode({ locale, path, name, description, learningResourceType }: LearningResourceInput) {
  return {
    '@type': 'LearningResource',
    '@id': `${pageUrl(locale, path)}#learning-resource`,
    name,
    description,
    learningResourceType,
    inLanguage: LOCALE_META[locale].htmlLang,
    educationalLevel: 'Preschool',
    typicalAgeRange: '2-6',
    audience: CHILD_AUDIENCE,
    isAccessibleForFree: true,
    publisher: { '@id': ORGANIZATION_ID },
  }
}

type VideoObjectInput = {
  locale: Locale
  path: string
  name: string
  description: string
  embedUrl?: string
  transcript: string
  thumbnailUrl: string
  /** Direct media file URL (B2 mp4), when the video is served as a file. */
  contentUrl?: string
  /** Real publication date only; omitted when unknown, never guessed. */
  uploadDate?: string
  /** Appended to the node id so a page can carry several VideoObjects. */
  idSuffix?: string
}

export function videoObjectNode({
  locale,
  path,
  name,
  description,
  embedUrl,
  transcript,
  thumbnailUrl,
  contentUrl,
  uploadDate,
  idSuffix,
}: VideoObjectInput) {
  return {
    '@type': 'VideoObject',
    '@id': `${pageUrl(locale, path)}#video${idSuffix ?? ''}`,
    name,
    description,
    ...(embedUrl ? { embedUrl } : {}),
    ...(contentUrl ? { contentUrl } : {}),
    transcript,
    thumbnailUrl,
    ...(uploadDate ? { uploadDate } : {}),
    inLanguage: LOCALE_META[locale].htmlLang,
  }
}
