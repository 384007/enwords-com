import type { Metadata } from 'next'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { LetterGrid } from '@/components/letter-grid'
import { PageIntro } from '@/components/page-intro'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type LettersPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/letters'

export async function generateMetadata({ params }: LettersPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const { meta } = getDictionary(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: meta.letters.title,
    description: meta.letters.description,
  })
}

export default async function LettersPage({ params }: LettersPageProps) {
  const locale = await resolveLocale(params)
  const dict = getDictionary(locale)

  return (
    <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-20">
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: dict.meta.letters.title,
          description: dict.meta.letters.description,
          crumbs: [
            { name: dict.nav.home, path: localePath(locale) },
            { name: dict.nav.letters, path: localePath(locale, PAGE_PATH) },
          ],
        })}
      />
      <PageIntro
        eyebrow={dict.pages.lettersIndex.eyebrow}
        title={dict.pages.lettersIndex.title}
        description={dict.pages.lettersIndex.description}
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
      </p>
      <div className="mt-14">
        <LetterGrid locale={locale} tileLabel={dict.home.letters.tileLabel} />
      </div>
    </div>
  )
}
