import type { ReactNode } from 'react'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { findBedtimeStoryByBreadcrumb } from '@/lib/content/bedtime-stories'
import { hasWordPage, meaningForWord } from '@/lib/content/letter-words'
import { findWordVideo } from '@/lib/content/word-videos'
import { localizeContent } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import type { GuideContent } from '@/lib/content/guides'
import { learningResourceGraph } from '@/lib/seo/schema'

type GuideArticleProps = {
  guide: GuideContent
  locale: Locale
}

const INTERNAL_URL_RE = /(https:\/\/enwords\.com(\/[A-Za-z0-9\-/_]*))/g
const PENDING_VIDEO_RE = /^视频待补——([a-z]+)\s+的\s+10\s+秒小视频还在制作中/i

function renderInlineText(text: string): ReactNode {
  const parts: ReactNode[] = []
  let lastIndex = 0
  for (const match of text.matchAll(INTERNAL_URL_RE)) {
    const fullUrl = match[1]
    const pathname = match[2] || '/'
    const start = match.index ?? 0
    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start))
    }
    parts.push(
      <Link key={`${start}-${pathname}`} href={pathname} className="font-semibold text-accent underline underline-offset-4 hover:opacity-80">
        {fullUrl}
      </Link>,
    )
    lastIndex = start + fullUrl.length
  }
  if (parts.length === 0) return text
  if (lastIndex < text.length) parts.push(text.slice(lastIndex))
  return parts
}

function renderParagraph(paragraph: string, locale: Locale): ReactNode {
  const pendingMatch = paragraph.match(PENDING_VIDEO_RE)
  if (pendingMatch) {
    const word = pendingMatch[1].toLowerCase()
    if (hasWordPage(word)) {
      return (
        <Link
          href={localePath(locale, `/words/${word}`)}
          className="inline-flex items-center gap-1.5 font-semibold text-accent underline underline-offset-4 hover:opacity-80"
        >
          ▶ 视频已上线：观看 {word} 的 10 秒英文发音短视频 →
        </Link>
      )
    }
  }
  return renderInlineText(paragraph)
}

export function GuideArticle({ guide, locale }: GuideArticleProps) {
  const bedtimeStory = CHINESE_LOCALES.includes(locale)
    ? findBedtimeStoryByBreadcrumb(guide.breadcrumbName)
    : undefined
  const storyWordLinks = bedtimeStory
    ? bedtimeStory.words.filter((word) => hasWordPage(word)).map((word) => {
        const rawMeaning = findWordVideo(word)?.meaning ?? meaningForWord(word)
        return {
          word,
          meaning: rawMeaning ? localizeContent(rawMeaning, locale) : null,
        }
      })
    : []

  return (
    <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
      {bedtimeStory && (
        <JsonLd
          data={learningResourceGraph({
            locale,
            path: `/stories/${bedtimeStory.slug}`,
            name: guide.meta.title,
            description: guide.meta.description,
            learningResourceType: 'Story',
          })}
        />
      )}
      <header>
        <p className="text-sm font-semibold text-accent">{guide.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-bold text-balance sm:text-5xl">{guide.h1}</h1>
        <p className="mt-6 rounded-3xl border border-border bg-card p-6 text-lg leading-8 text-pretty">{guide.summary}</p>
      </header>

      <div className="mt-14 space-y-14">
        {guide.sections.map((section, index) => (
          <section key={section.heading} aria-labelledby={`guide-section-${index}`}>
            <h2 id={`guide-section-${index}`} className="text-2xl font-bold text-balance">
              {section.heading}
            </h2>
            {section.paragraphs?.map((paragraph) => (
              <p key={paragraph} className="mt-4 text-lg leading-8 text-muted-foreground text-pretty">
                {renderParagraph(paragraph, locale)}
              </p>
            ))}
            {section.bullets && (
              <ul className="mt-5 space-y-3">
                {section.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-lg leading-8 text-muted-foreground text-pretty">
                    <span aria-hidden="true" className="mt-3.5 size-2 shrink-0 rounded-full bg-accent" />
                    <span>{renderInlineText(bullet)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {storyWordLinks.length > 0 && (
        <nav aria-labelledby="guide-story-words" className="mt-16 border-t border-border pt-10">
          <h2 id="guide-story-words" className="text-xl font-bold">
            {locale === 'zh-hant'
              ? `本篇故事 ${storyWordLinks.length} 個英文單字的免費發音影片頁`
              : `本篇故事 ${storyWordLinks.length} 个英文词的免费发音视频页`}
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {storyWordLinks.map((item) => (
              <li key={item.word}>
                <Link
                  href={localePath(locale, `/words/${item.word}`)}
                  className="block rounded-2xl border border-border px-5 py-4 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  ▶ {item.word}
                  {item.meaning ? `（${item.meaning}）` : ''}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {guide.faq.length > 0 && (
      <section aria-labelledby="guide-faq" className="mt-16">
        <h2 id="guide-faq" className="text-2xl font-bold">
          {guide.faqHeading}
        </h2>
        <div className="mt-6 space-y-4">
          {guide.faq.map((item) => (
            <div key={item.question} className="rounded-3xl border border-border bg-card p-6">
              <h3 className="text-lg font-bold text-balance">{item.question}</h3>
              <p className="mt-3 leading-7 text-muted-foreground text-pretty">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
      )}

      <nav aria-labelledby="guide-related" className="mt-16 border-t border-border pt-10">
        <h2 id="guide-related" className="text-xl font-bold">
          {guide.relatedHeading}
        </h2>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {guide.related.map((link) => (
            <li key={link.path}>
              <Link
                href={localePath(locale, link.path)}
                className="block rounded-2xl border border-border px-5 py-4 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-12 text-sm text-muted-foreground">{guide.updatedLabel}</p>
    </article>
  )
}
