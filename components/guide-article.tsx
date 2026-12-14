import type { ReactNode } from 'react'
import Link from 'next/link'
import { JsonLd } from '@/components/json-ld'
import { BEDTIME_STORIES, findBedtimeStoryByBreadcrumb } from '@/lib/content/bedtime-stories'
import { findLetterWord, hasWordPage, meaningForWord } from '@/lib/content/letter-words'
import { findWordVideo } from '@/lib/content/word-videos'
import { localizeContent } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import type { GuideContent } from '@/lib/content/guides'
import { learningResourceGraph } from '@/lib/seo/schema'

type GuideArticleProps = {
  guide: GuideContent
  locale: Locale
  topSlot?: ReactNode
  afterSectionsSlot?: ReactNode
}

const INLINE_LINK_RE = /\[([^\]]+)\]\((\/[A-Za-z0-9\-/_]*)\)|(https:\/\/enwords\.com(\/[A-Za-z0-9\-/_]*))/g
const PENDING_VIDEO_RE = /^视频待补——([a-z]+)\s+的\s+10\s+秒小视频还在制作中/i

const STORY_CORE_LINK_VARIANTS: readonly {
  zh: { path1: string; label1: string; path2: string; label2: string }
  'zh-hant': { path1: string; label1: string; path2: string; label2: string }
}[] = [
  {
    zh: { path1: '/kids-learn-english', label1: '2–6 岁在家陪读起步顺序', path2: '', label2: 'EnWords 首页全部免费启蒙资源' },
    'zh-hant': { path1: '/kids-learn-english', label1: '2–6 歲在家陪讀起步順序', path2: '', label2: 'EnWords 首頁全部免費啟蒙資源' },
  },
  {
    zh: { path1: '/children-english-learning', label1: '分龄听力与日常复现节奏', path2: '/kids-learn-english', label2: '零基础英语启蒙方法' },
    'zh-hant': { path1: '/children-english-learning', label1: '分齡聽力與日常複現節奏', path2: '/kids-learn-english', label2: '零基礎英文啟蒙方法' },
  },
  {
    zh: { path1: '/kids-learn-english', label1: '小孩学英文', path2: '/children-english-learning', label2: '儿童英语学习阶段与免费资源挑选' },
    'zh-hant': { path1: '/kids-learn-english', label1: '小孩學英文', path2: '/children-english-learning', label2: '兒童英語學習階段與免費資源挑選' },
  },
  {
    zh: { path1: '', label1: '免费 ABC 英语启蒙视频总入口', path2: '/kids-learn-english', label2: '学龄前英语在家怎么起步' },
    'zh-hant': { path1: '', label1: '免費 ABC 英文啟蒙影片總入口', path2: '/kids-learn-english', label2: '學齡前英文在家怎麼起步' },
  },
  {
    zh: { path1: '/children-english-learning', label1: '在家陪学儿童英语怎么规划', path2: '', label2: '回到 EnWords 首页挑单词表与游戏' },
    'zh-hant': { path1: '/children-english-learning', label1: '在家陪學兒童英文怎麼規劃', path2: '', label2: '回到 EnWords 首頁挑單字表與遊戲' },
  },
]

function renderInlineText(text: string, locale: Locale): ReactNode {
  const parts: ReactNode[] = []
  let lastIndex = 0
  for (const match of text.matchAll(INLINE_LINK_RE)) {
    const start = match.index ?? 0
    if (start > lastIndex) {
      parts.push(text.slice(lastIndex, start))
    }
    if (match[1] && match[2]) {
      const rawPath = match[2] === '/' ? '' : match[2]
      parts.push(
        <Link
          key={`${start}-${match[2]}`}
          href={localePath(locale, rawPath)}
          className="font-semibold text-accent underline underline-offset-4 hover:opacity-80"
        >
          {match[1]}
        </Link>,
      )
      lastIndex = start + match[0].length
    } else if (match[3]) {
      const fullUrl = match[3]
      const pathname = match[4] || '/'
      parts.push(
        <Link key={`${start}-${pathname}`} href={pathname} className="font-semibold text-accent underline underline-offset-4 hover:opacity-80">
          {fullUrl}
        </Link>,
      )
      lastIndex = start + fullUrl.length
    }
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
  return renderInlineText(paragraph, locale)
}

export function GuideArticle({ guide, locale, topSlot, afterSectionsSlot }: GuideArticleProps) {
  const bedtimeStory = CHINESE_LOCALES.includes(locale)
    ? findBedtimeStoryByBreadcrumb(guide.breadcrumbName)
    : undefined
  const storyIndex = bedtimeStory
    ? Math.max(0, BEDTIME_STORIES.findIndex((s) => s.slug === bedtimeStory.slug))
    : 0
  const storyCoreLinks = bedtimeStory
    ? STORY_CORE_LINK_VARIANTS[storyIndex % STORY_CORE_LINK_VARIANTS.length][
        locale === 'zh-hant' ? 'zh-hant' : 'zh'
      ]
    : null
  const storyWordLinks = bedtimeStory
    ? bedtimeStory.words.filter((word) => hasWordPage(word)).map((word) => {
        const rawMeaning = findWordVideo(word)?.meaning ?? meaningForWord(word)
        const ipa = findLetterWord(word)?.ipa ?? ''
        return {
          word,
          ipa,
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

      {topSlot}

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
                    <span>{renderInlineText(bullet, locale)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {afterSectionsSlot}

      {storyWordLinks.length > 0 && (
        <nav aria-labelledby="guide-story-words" className="mt-16 border-t border-border pt-10">
          <h2 id="guide-story-words" className="text-xl font-bold">
            {locale === 'zh-hant'
              ? `本篇故事 ${storyWordLinks.length} 個英文單字的免費發音影片與可列印單字表`
              : `本篇故事 ${storyWordLinks.length} 个英文词的免费发音视频与可打印词表`}
          </h2>
          <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {storyWordLinks.map((item) => (
              <li key={item.word}>
                <Link
                  href={localePath(locale, `/words/${item.word}`)}
                  className="block rounded-2xl border border-border px-5 py-4 font-semibold transition hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  ▶ {item.word}
                  {item.ipa ? ` ${item.ipa}` : ''}
                  {item.meaning ? `（${item.meaning}）` : ''}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-6 rounded-3xl border border-border bg-card p-6">
            <h3 className="text-base font-bold">
              {locale === 'zh-hant' ? '列印單字表這樣用（每篇故事單字表皆可列印）' : '打印词表这样用（每篇故事词表均可打印）'}
            </h3>
            <p className="mt-2 text-sm leading-7 text-muted-foreground">
              {locale === 'zh-hant'
                ? '按 Ctrl+P（Mac 按 Cmd+P）或使用瀏覽器「列印／另存為 PDF」，即可把這 6 個單字與發音頁留存給孩子複習。睡前聽完故事後，隔天吃早餐或上學路上挑 2 個單字指認跟讀，再用單字影片與小遊戲複現。家用或課堂列印皆免費，請保留 enwords.com 出處，勿售賣；本故事為人工智慧輔助生成、經人工整理後發佈的虛構共讀文本。'
                : '按 Ctrl+P（Mac 按 Cmd+P）或浏览器「打印 / 另存为 PDF」，即可把本篇 6 词表印出带在身边复习。睡前听完故事，第二天吃早饭或上学路上挑 2 个词指认跟读，再点上方卡片看 10 秒发音视频。家庭或课堂打印均免费，请保留 enwords.com 出处，勿售卖；本故事为人工智能辅助生成、经人工整理后发布的虚构共读文本。'}
            </p>
            {storyCoreLinks && (
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                {locale === 'zh-hant' ? '想把睡前故事放進每天 10–15 分鐘的陪讀節奏，可以接著看 ' : '想把睡前故事放进每天 10–15 分钟的陪读节奏，可以接着看 '}
                <Link
                  href={localePath(locale, storyCoreLinks.path1)}
                  className="font-semibold text-accent underline underline-offset-4 hover:opacity-80"
                >
                  {storyCoreLinks.label1}
                </Link>
                {locale === 'zh-hant' ? ' 或 ' : ' 或 '}
                <Link
                  href={localePath(locale, storyCoreLinks.path2)}
                  className="font-semibold text-accent underline underline-offset-4 hover:opacity-80"
                >
                  {storyCoreLinks.label2}
                </Link>
                {locale === 'zh-hant' ? '。' : '。'}
              </p>
            )}
          </div>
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
