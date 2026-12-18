import { LOCALE_META, LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { CONTACT_EMAIL, SITE, SOCIAL_LINKS } from '@/lib/site'

const SCHEMA_CONTEXT = 'https://schema.org'
const ORGANIZATION_ID = `${SITE.url}/#organization`
const WEBSITE_ID = `${SITE.url}/#website`
const DEFAULT_IMAGE = `${SITE.url}/images/og-enwords.png`
const SITE_ALTERNATE_NAMES = ['enwords', 'En Words', 'en words', 'EnWords.com', 'enwords.com'] as const

/** Supported site languages as BCP 47 tags, aligned with LOCALE_META. */
const SITE_LANGUAGES = LOCALES.map((item) => LOCALE_META[item].htmlLang)

/** Verified site topics for EducationalOrganization.knowsAbout per locale. */
const KNOWS_ABOUT: Record<Locale, readonly string[]> = {
  zh: [
    '儿童英语启蒙',
    'A–Z 英文字母发音',
    '自然拼读入门',
    '儿童基础英文单词与高频词',
    '幼儿英语单词短视频',
    '儿童英语单词小游戏',
    '儿童英文短篇故事与亲子共读',
    '2–6 岁家庭英语启蒙指南',
  ],
  'zh-hant': [
    '兒童英語啟蒙',
    'A–Z 英文字母發音',
    '自然拼讀入門',
    '兒童基礎英文單字與高頻詞',
    '幼兒英語單字短影片',
    '兒童英語單字小遊戲',
    '兒童英文短篇故事與親子共讀',
    '2–6 歲家庭英語啟蒙指南',
  ],
  en: [
    'Early English learning for children',
    'A–Z alphabet and letter sounds',
    'Phonics for kids',
    'Beginner English vocabulary and sight words',
    'Short ABC English word videos',
    'Interactive English word games for kids',
    'Short English stories for kids',
    'Home English learning guides for ages 2–6',
    'Mandarin Chinese and pinyin for kids',
  ],
}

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
        alternateName: [...SITE_ALTERNATE_NAMES],
        url: pageUrl('en', ''),
        logo: absoluteUrl('/icon.png?v=20261214b'),
        description,
        email: CONTACT_EMAIL,
        sameAs: SOCIAL_LINKS.map((link) => link.url),
        knowsAbout: KNOWS_ABOUT[locale],
        knowsLanguage: SITE_LANGUAGES,
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        name: SITE.name,
        alternateName: [...SITE_ALTERNATE_NAMES],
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
  /** When set, overrides the default WebPage @type (e.g. CollectionPage or AboutPage). */
  webPageType?: string
  /** Optional last-modified date on the WebPage node when explicitly displayed on page. */
  dateModified?: string
  /** When true, links the WebPage node to the existing site EducationalOrganization via about.@id. */
  webPageAboutOrganization?: boolean
  /** Optional mainEntity @id reference on the WebPage node (e.g. an ItemList). */
  mainEntityId?: string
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
  webPageType = 'WebPage',
  dateModified,
  webPageAboutOrganization,
  mainEntityId,
  learningResourceType,
  extraNodes,
}: PageGraphInput) {
  const url = pageUrl(locale, path)
  const inLanguage = LOCALE_META[locale].htmlLang
  const webPageId = `${url}#webpage`
  const breadcrumbId = `${url}#breadcrumb`

  const graph: Record<string, unknown>[] = [
    {
      '@type': webPageType,
      '@id': webPageId,
      url,
      name,
      description,
      inLanguage,
      ...(dateModified ? { dateModified } : {}),
      ...(webPageAboutOrganization ? { about: { '@id': ORGANIZATION_ID } } : {}),
      ...(mainEntityId ? { mainEntity: { '@id': mainEntityId } } : {}),
      isPartOf: { '@id': WEBSITE_ID },
      breadcrumb: { '@id': breadcrumbId },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': breadcrumbId,
      itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: index === 0 ? SITE.name : crumb.name,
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

/** Standalone JSON-LD graph containing a single LearningResource node for shared templates. */
export function learningResourceGraph(input: LearningResourceInput) {
  return {
    '@context': SCHEMA_CONTEXT,
    '@graph': [learningResourceNode(input)],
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
  /** Real MIME format (e.g. video/mp4) when contentUrl is a direct media file. */
  encodingFormat?: string
  /** Real pixel dimensions when known from the actual video file. */
  width?: number
  height?: number
  /** Real publication date only; omitted when unknown, never guessed. */
  uploadDate?: string
  /** Real ISO 8601 duration (e.g. PT10S) only; omitted when unknown, never guessed. */
  duration?: string
  /** Whether the video is family-friendly (true for ages 2-6 kids content). */
  isFamilyFriendly?: boolean
  /** Emit SeekToAction pointing to ?t={seek_to_second_number} when player supports seeking. */
  seekAction?: boolean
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
  encodingFormat,
  width,
  height,
  uploadDate,
  duration,
  isFamilyFriendly,
  seekAction,
  idSuffix,
}: VideoObjectInput) {
  const url = pageUrl(locale, path)
  return {
    '@type': 'VideoObject',
    '@id': `${url}#video${idSuffix ?? ''}`,
    url,
    name,
    description,
    ...(embedUrl ? { embedUrl } : {}),
    ...(contentUrl ? { contentUrl } : {}),
    ...(encodingFormat ? { encodingFormat } : {}),
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
    ...(transcript ? { transcript } : {}),
    thumbnailUrl,
    ...(uploadDate ? { uploadDate } : {}),
    ...(duration ? { duration } : {}),
    ...(isFamilyFriendly !== undefined ? { isFamilyFriendly } : {}),
    ...(seekAction
      ? {
          potentialAction: {
            '@type': 'SeekToAction',
            target: `${url}?t={seek_to_second_number}`,
            'startOffset-input': 'required name=seek_to_second_number',
          },
        }
      : {}),
    inLanguage: LOCALE_META[locale].htmlLang,
    isAccessibleForFree: true,
    publisher: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: { '@id': `${url}#webpage` },
  }
}

type ImageObjectInput = {
  locale: Locale
  path: string
  contentUrl: string
  name: string
  caption: string
  width?: number
  height?: number
  idSuffix?: string
}

export function imageObjectNode({
  locale,
  path,
  contentUrl,
  name,
  caption,
  width,
  height,
  idSuffix,
}: ImageObjectInput) {
  const url = pageUrl(locale, path)
  return {
    '@type': 'ImageObject',
    '@id': `${url}#image${idSuffix ?? ''}`,
    url: contentUrl,
    contentUrl,
    name,
    caption,
    ...(width ? { width } : {}),
    ...(height ? { height } : {}),
    inLanguage: LOCALE_META[locale].htmlLang,
    isAccessibleForFree: true,
    representativeOfPage: true,
    creator: { '@id': ORGANIZATION_ID },
    mainEntityOfPage: { '@id': `${url}#webpage` },
  }
}
