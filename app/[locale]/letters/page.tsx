import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { LetterGrid } from '@/components/letter-grid'
import { PageIntro } from '@/components/page-intro'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type LettersPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/letters'

const ZH_HANT_META = {
  title: 'A–Z 英文字母發音與學英文影片',
  description:
    '適合 2–6 歲兒童學英文的 A–Z 字母表：每個字母附發音說明、基礎單字、例句與免費英文啟蒙影片，陪孩子從字母開始學英文。',
}

const ZH_HANT_INTRO = {
  eyebrow: '英文字母 · 學英文',
  title: 'A–Z 英文字母學英文影片',
  description:
    '每個字母一頁，內含該字母的免費英文影片：一個字母、一個單字、一個小故事。點選字母即可開始學英文。',
}

function lettersMeta(locale: Locale) {
  const { meta } = getDictionary(locale)
  return locale === 'zh-hant' ? ZH_HANT_META : meta.letters
}

export async function generateMetadata({ params }: LettersPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const meta = lettersMeta(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.title,
    description: meta.description,
  })
}

export default async function LettersPage({ params }: LettersPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)
  const meta = lettersMeta(locale)
  const intro = locale === 'zh-hant' ? ZH_HANT_INTRO : dict.pages.lettersIndex

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: meta.title,
          description: meta.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.nav.letters, path: localePath(locale, PAGE_PATH) },
          ],
          learningResourceType: 'Collection',
        })}
      />
      <PageIntro
        eyebrow={intro.eyebrow}
        title={intro.title}
        description={intro.description}
      />
      <p className="mt-8 text-lg leading-8 text-muted-foreground text-pretty">
        <Link
          href={localePath(locale, '/words')}
          className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {locale === 'en' ? 'Word list' : locale === 'zh-hant' ? '單字總表' : '单词总表'}
        </Link>
        {locale === 'en'
          ? ' — all words by letter and by theme, with pronunciation and examples.'
          : locale === 'zh-hant'
            ? '——全部單字按字母和主題整理，配音標和例句。'
            : '——全部单词按字母和主题整理，配音标和例句。'}
        {' · '}
        <Link
          href={localePath(locale, '/phonics-for-kids')}
          className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {locale === 'en' ? 'Phonics for kids' : locale === 'zh-hant' ? '兒童自然拼讀入門' : '儿童自然拼读入门'}
        </Link>
        {' · '}
        <Link
          href={localePath(locale, '/kids-learn-english')}
          className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          {locale === 'en' ? 'Kids learn English at home' : locale === 'zh-hant' ? '小孩學英文入門指南' : '小孩学英文入门指南'}
        </Link>
      </p>
      <div className="mt-14">
        <LetterGrid locale={locale} tileLabel={dict.home.letters.tileLabel} />
      </div>
    </div>
  )
}
