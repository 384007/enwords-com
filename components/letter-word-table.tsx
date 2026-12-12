// Real HTML word table for a letter page (GEO upgrade, Dec 2026).
// Columns: word | phonetic | Chinese meaning (zh locales only) | example | video.
// Video links come from the real public ledger only; words without a video
// show "video coming soon" — never an invented link.
import Link from 'next/link'
import { hasWordPage, videoLinksForWord, type LetterWordRow } from '@/lib/content/letter-words'
import { ZH_EXAMPLE, zhForLocale } from '@/lib/content/zh-translations'
import { findWordVideo } from '@/lib/content/word-videos'
import { localePath, type Locale } from '@/lib/i18n/config'
import type { Dictionary } from '@/lib/i18n/dictionaries/zh'
import { toTraditional } from '@/lib/i18n/traditional'

type LetterWordTableProps = {
  letter: string
  rows: LetterWordRow[]
  locale: Locale
  copy: Dictionary['pages']['letterWords']
  /** Overrides the section heading (used by theme pages). */
  title?: string
}

export function LetterWordTable({ letter, rows, locale, copy, title }: LetterWordTableProps) {
  const showMeaning = locale !== 'en'

  return (
    <section aria-labelledby="letter-words-title" className="mt-14">
      <h2 id="letter-words-title" className="text-2xl font-bold text-balance">
        {title ?? copy.tableTitle.replace('{letter}', letter)}
      </h2>
      <div className="mt-6 overflow-x-auto rounded-3xl border border-border">
        <table className="w-full min-w-160 border-collapse text-left">
          <thead>
            <tr className="bg-card text-sm font-semibold">
              <th scope="col" className="px-5 py-4">{copy.colWord}</th>
              <th scope="col" className="px-5 py-4">{copy.colPhonetic}</th>
              {showMeaning ? (
                <th scope="col" className="px-5 py-4">{copy.colMeaning}</th>
              ) : null}
              <th scope="col" className="px-5 py-4">{copy.colExample}</th>
              <th scope="col" className="px-5 py-4">{copy.colVideo}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const links = videoLinksForWord(row.word)
              const meaning = locale === 'zh-hant' ? toTraditional(row.zh) : row.zh
              const exampleZh = zhForLocale(ZH_EXAMPLE[row.word], locale)
              return (
                <tr key={row.word} id={`word-${row.word}`} className="border-t border-border align-top">
                  <td className="px-5 py-4 text-lg font-bold">
                    {hasWordPage(row.word) ? (
                      <Link
                        href={localePath(locale, `/words/${row.word}`)}
                        className="rounded hover:text-accent focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {row.word}
                      </Link>
                    ) : (
                      row.word
                    )}
                    <Link
                      href={localePath(locale, `/play/${row.word}`)}
                      className="mt-1 block text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      🎮 {locale === 'en' ? 'Play' : locale === 'zh-hant' ? '玩小遊戲' : '玩小游戏'}
                    </Link>
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">{row.ipa}</td>
                  {showMeaning ? <td className="px-5 py-4">{meaning}</td> : null}
                  <td className="px-5 py-4 text-muted-foreground">
                    {row.example}
                    {exampleZh ? <span className="mt-1 block text-foreground">{exampleZh}</span> : null}
                  </td>
                  <td className="px-5 py-4 whitespace-nowrap">
                    {findWordVideo(row.word)?.b2File ? (
                      <Link
                        href={localePath(locale, `/words/${row.word}`)}
                        className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {copy.videoWatch}
                      </Link>
                    ) : links.length > 0 ? (
                      <a
                        href={links[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {links[0].label}
                      </a>
                    ) : (
                      <span className="text-sm text-muted-foreground">{copy.videoNone}</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}
