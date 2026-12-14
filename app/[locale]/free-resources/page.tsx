import type { Metadata } from 'next'
import Link from 'next/link'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { FREE_RESOURCES, type GuideContent } from '@/lib/content/guides'
import { FREE_RESOURCES_EN } from '@/lib/content/english-guides'
import { getDictionary, localizeContent, resolveLocale } from '@/lib/i18n'
import { LOCALES, localePath, type Locale } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type FreeResourcesPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/free-resources'
const PAGE_UPDATED = '2026-12-12'

type WeeklyRow = {
  day: string
  duration: string
  ages23: string
  ages46: string
  links: { path: string; label: string }[]
}

const WEEKLY_PLAN: Record<
  Locale,
  {
    heading: string
    subtitle: string
    colDay: string
    colTime: string
    col23: string
    col46: string
    colLinks: string
    footerNote: string
    rows: WeeklyRow[]
  }
> = {
  zh: {
    heading: '2–6 岁零成本周课表（周一至周日 · 可打印）',
    subtitle: '每天 10–15 分钟，全部使用本站免费资源，无广告、免注册。浏览器按 Ctrl+P / Cmd+P 可直接打印或另存为 PDF。',
    colDay: '星期',
    colTime: '时长',
    col23: '2–3 岁（听看模仿）',
    col46: '4–6 岁（字母/拼读/跟读）',
    colLinks: '对应免费入口',
    footerNote: '出处：enwords.com · 家长与老师可免费打印自用或课堂分发，请保留出处，勿售卖。',
    rows: [
      {
        day: '周一',
        duration: '10 分钟',
        ages23: '听 1 首动作儿歌 + 看 1 支字母单词视频',
        ages46: '选 1 个字母听常见发音 + 看对应例词视频',
        links: [
          { path: '/letters', label: '字母 A–Z' },
          { path: '/kids-english-songs', label: '英文儿歌' },
        ],
      },
      {
        day: '周二',
        duration: '10–15 分钟',
        ages23: '重看周一那支视频，家长带孩子指图跟念 1 个词',
        ages46: '在单词表里找出同字母或同主题的 2 个新词跟读',
        links: [
          { path: '/videos', label: 'ABC 视频' },
          { path: '/words', label: '单词总表' },
        ],
      },
      {
        day: '周三',
        duration: '10 分钟',
        ages23: '听音点选小游戏：家长读、孩子点图片',
        ages46: '用听音点选小游戏复习本周已学字母和单词',
        links: [
          { path: '/game', label: '单词小游戏' },
          { path: '/english-games-for-kids', label: '游戏玩法' },
        ],
      },
      {
        day: '周四',
        duration: '10–15 分钟',
        ages23: '用打印闪卡看图认词（每次 3–4 张）',
        ages46: '先听单词发音视频，再完成 1–2 个字母描红格',
        links: [
          { path: '/printable-flashcards', label: '可打印闪卡' },
          { path: '/printable-worksheets', label: '字母描红' },
        ],
      },
      {
        day: '周五',
        duration: '10–15 分钟',
        ages23: '唱一遍本周听过的儿歌，用生活实物再指认一次',
        ages46: '练自然拼读首音配对 + 认读 2–3 个高频词短句',
        links: [
          { path: '/phonics-for-kids', label: '自然拼读' },
          { path: '/sight-words-for-kids', label: '高频词' },
        ],
      },
      {
        day: '周六',
        duration: '12–15 分钟',
        ages23: '睡前亲子共读半篇短故事（前 3 关）',
        ages46: '共读 1 篇英文短篇故事，并做文末词汇复习卡',
        links: [
          { path: '/stories', label: '英文故事' },
          { path: '/parent-child-english-phrases', label: '亲子口语' },
        ],
      },
      {
        day: '周日',
        duration: '10 分钟',
        ages23: '不加新词，只重播本周最喜欢的视频或故事',
        ages46: '用 300 词主题清单挑 3 个本周旧词抽查、轻松收尾',
        links: [
          { path: '/first-300-english-words', label: '300 词清单' },
          { path: '/age-guide', label: '分龄指南' },
        ],
      },
    ],
  },
  'zh-hant': {
    heading: '2–6 歲零成本週課表（週一至週日 · 可列印）',
    subtitle: '每天 10–15 分鐘，全部使用本站免費學英文資源，無廣告、免註冊。瀏覽器按 Ctrl+P / Cmd+P 可直接列印或另存為 PDF。',
    colDay: '星期',
    colTime: '時長',
    col23: '2–3 歲（聽看模仿）',
    col46: '4–6 歲（字母／拼讀／跟讀）',
    colLinks: '對應免費入口',
    footerNote: '出處：enwords.com · 家長與老師可免費列印自用或課堂分發，請保留出處，勿售賣。',
    rows: [
      {
        day: '週一',
        duration: '10 分鐘',
        ages23: '聽 1 首動作兒歌 ＋ 看 1 支字母單字影片',
        ages46: '選 1 個字母聽常見發音 ＋ 看對應例詞影片',
        links: [
          { path: '/letters', label: '字母 A–Z' },
          { path: '/kids-english-songs', label: '英文兒歌' },
        ],
      },
      {
        day: '週二',
        duration: '10–15 分鐘',
        ages23: '重看週一那支影片，家長帶孩子指圖跟唸 1 個單字',
        ages46: '在單字表裡找出同字母或同主題的 2 個新單字跟讀',
        links: [
          { path: '/videos', label: 'ABC 影片' },
          { path: '/words', label: '單字總表' },
        ],
      },
      {
        day: '週三',
        duration: '10 分鐘',
        ages23: '聽音點選小遊戲：家長唸、孩子點圖片',
        ages46: '用聽音點選小遊戲複習本週已學字母與單字',
        links: [
          { path: '/game', label: '單字小遊戲' },
          { path: '/english-games-for-kids', label: '遊戲玩法' },
        ],
      },
      {
        day: '週四',
        duration: '10–15 分鐘',
        ages23: '用列印閃卡看圖認字（每次 3–4 張）',
        ages46: '先聽單字發音影片，再完成 1–2 個字母描紅格',
        links: [
          { path: '/printable-flashcards', label: '可列印閃卡' },
          { path: '/printable-worksheets', label: '字母描紅' },
        ],
      },
      {
        day: '週五',
        duration: '10–15 分鐘',
        ages23: '唱一遍本週聽過的兒歌，用生活實物再指認一次',
        ages46: '練自然拼讀首音配對 ＋ 認讀 2–3 個高頻詞短句',
        links: [
          { path: '/phonics-for-kids', label: '自然拼讀' },
          { path: '/sight-words-for-kids', label: '高頻詞' },
        ],
      },
      {
        day: '週六',
        duration: '12–15 分鐘',
        ages23: '睡前親子共讀半篇短故事（前 3 關）',
        ages46: '共讀 1 篇英文短篇故事，並做文末單字複習卡',
        links: [
          { path: '/stories', label: '英文故事' },
          { path: '/parent-child-english-phrases', label: '親子口語' },
        ],
      },
      {
        day: '週日',
        duration: '10 分鐘',
        ages23: '不加新單字，只重播本週最喜歡的影片或故事',
        ages46: '用 300 單字主題清單挑 3 個本週舊單字抽查、輕鬆收尾',
        links: [
          { path: '/first-300-english-words', label: '300 單字清單' },
          { path: '/age-guide', label: '分齡指南' },
        ],
      },
    ],
  },
  en: {
    heading: 'Zero-cost weekly English schedule for ages 2–6 (Monday–Sunday · Printable)',
    subtitle: '10 to 15 minutes a day using free EnWords pages only — no ads, no sign-up. Press Ctrl+P / Cmd+P in your browser to print or save as PDF.',
    colDay: 'Day',
    colTime: 'Time',
    col23: 'Ages 2–3 (listen & point)',
    col46: 'Ages 4–6 (sounds, blending & reading)',
    colLinks: 'Free EnWords links',
    footerNote: 'Source: enwords.com · Free for parents and teachers to print for home or classroom use; please keep the attribution and do not sell.',
    rows: [
      {
        day: 'Monday',
        duration: '10 min',
        ages23: 'Sing 1 action song + watch 1 letter word video',
        ages46: 'Pick 1 letter sound + watch its example word video',
        links: [
          { path: '/letters', label: 'Letters A–Z' },
          { path: '/kids-english-songs', label: 'English songs' },
        ],
      },
      {
        day: 'Tuesday',
        duration: '10–15 min',
        ages23: 'Replay Monday’s video and point to the picture word together',
        ages46: 'Pick 2 more words with the same letter or theme to say aloud',
        links: [
          { path: '/videos', label: 'ABC videos' },
          { path: '/words', label: 'Word index' },
        ],
      },
      {
        day: 'Wednesday',
        duration: '10 min',
        ages23: 'Play listen-and-tap together: parent says the word, child taps',
        ages46: 'Review this week’s letters and words with a listen-and-tap game',
        links: [
          { path: '/game', label: 'Word games' },
          { path: '/english-games-for-kids', label: 'Game guide' },
        ],
      },
      {
        day: 'Thursday',
        duration: '10–15 min',
        ages23: 'Look at 3–4 printed picture flashcards together',
        ages46: 'Watch the word video first, then trace 1–2 letters and words',
        links: [
          { path: '/printable-flashcards', label: 'Flashcards' },
          { path: '/printable-worksheets', label: 'Tracing sheets' },
        ],
      },
      {
        day: 'Friday',
        duration: '10–15 min',
        ages23: 'Sing this week’s song again and find real objects around the room',
        ages46: 'Practise first-sound phonics + spot 2–3 sight words in short lines',
        links: [
          { path: '/phonics-for-kids', label: 'Phonics guide' },
          { path: '/sight-words-for-kids', label: 'Sight words' },
        ],
      },
      {
        day: 'Saturday',
        duration: '12–15 min',
        ages23: 'Shared read-aloud of one short story picture by picture',
        ages46: 'Echo-read a short story together and try the parent-child phrases',
        links: [
          { path: '/stories', label: 'Short stories' },
          { path: '/parent-child-english-phrases', label: 'Daily phrases' },
        ],
      },
      {
        day: 'Sunday',
        duration: '10 min',
        ages23: 'No new words — replay favourite videos or songs only',
        ages46: 'Spot-check 3 words from the 300 starter list and end on a win',
        links: [
          { path: '/first-300-english-words', label: '300 word list' },
          { path: '/age-guide', label: 'Age guide' },
        ],
      },
    ],
  },
}

function guideFor(locale: Locale): GuideContent {
  return locale === 'en' ? FREE_RESOURCES_EN : localizeContent(FREE_RESOURCES, locale)
}

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: FreeResourcesPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  const guide = guideFor(locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: LOCALES,
  })
}

export default async function FreeResourcesPage({ params }: FreeResourcesPageProps) {
  const locale = await resolveLocale(params)
  const { nav } = getDictionary(locale)
  const guide = guideFor(locale)
  const plan = WEEKLY_PLAN[locale]

  const weeklyPlanSection = (
    <section aria-labelledby="weekly-plan-heading" className="mt-14 rounded-3xl border border-border bg-card p-6 sm:p-8">
      <h2 id="weekly-plan-heading" className="text-2xl font-bold text-balance">
        {plan.heading}
      </h2>
      <p className="mt-3 text-base leading-7 text-muted-foreground">{plan.subtitle}</p>
      <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-background">
        <table className="w-full min-w-160 border-collapse text-left text-sm">
          <thead>
            <tr className="bg-card font-semibold">
              <th scope="col" className="px-4 py-3">{plan.colDay}</th>
              <th scope="col" className="px-4 py-3">{plan.colTime}</th>
              <th scope="col" className="px-4 py-3">{plan.col23}</th>
              <th scope="col" className="px-4 py-3">{plan.col46}</th>
              <th scope="col" className="px-4 py-3">{plan.colLinks}</th>
            </tr>
          </thead>
          <tbody>
            {plan.rows.map((row) => (
              <tr key={row.day} className="border-t border-border align-top">
                <td className="px-4 py-3 font-bold whitespace-nowrap">{row.day}</td>
                <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">{row.duration}</td>
                <td className="px-4 py-3 leading-6 text-muted-foreground">{row.ages23}</td>
                <td className="px-4 py-3 leading-6 text-muted-foreground">{row.ages46}</td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    {row.links.map((link) => (
                      <Link
                        key={link.path}
                        href={localePath(locale, link.path)}
                        className="font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {link.label}
                      </Link>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{plan.footerNote}</p>
    </section>
  )

  return (
    <>
      <JsonLd
        data={pageGraph({
          locale,
          path: PAGE_PATH,
          name: guide.meta.title,
          description: guide.meta.description,
          crumbs: [
            { name: nav.home, path: localePath(locale) },
            { name: guide.breadcrumbName, path: localePath(locale, PAGE_PATH) },
          ],
          faq: guide.faq,
          learningResourceType: 'Guide',
          article: { headline: guide.h1, datePublished: PAGE_UPDATED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} afterSectionsSlot={weeklyPlanSection} />
    </>
  )
}
