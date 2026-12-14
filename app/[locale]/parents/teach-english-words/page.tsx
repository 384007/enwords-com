import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import type { GuideContent } from '@/lib/content/guides'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type TeachEnglishWordsPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/parents/teach-english-words'
const DATE_PUBLISHED = '2026-12-11'

/** Simplified Chinese only: the other locales have no version of this guide. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '小孩如何学英文单词',
      description:
        '小孩如何学英文单词：从多少词开始、先学哪些、字母还是单词先、怎么用图片视频教、每天几个词、怎么复习，给 2–6 岁家长的实用指南。',
    },
    breadcrumbName: '小孩如何学英文单词',
    eyebrow: '家长指南',
    h1: '小孩如何学英文单词',
    summary:
      '简短回答：小孩学英文单词不用背。先听、再认、再说：从家里能看到、摸到的东西开始，每天认 2–3 个新词，每次 10 分钟以内，用图片和 10 秒短视频认词，睡前再指一指、说一说。第二天复习一遍，一周后再复习一次。单词不是背下来的，是在生活里反复见到的。',
    sections: [
      {
        heading: '小孩学英文单词，从多少词开始？先学哪些？',
        paragraphs: [
          '先从 30–50 个最常见的词开始就够了：身体部位（nose、eye、手）、家里常见的东西（cup、door、bed）、动物（cat、dog、bird）和食物（apple、banana、egg）。这些词孩子每天都能看到、摸到，学起来最快。',
          '不要一上来就教抽象词和长单词。先教能指着说的词：看到猫说 cat，拿起杯子说 cup。一个词学会了，再加下一个。',
        ],
      },
      {
        heading: '先学字母还是先学单词？',
        paragraphs: [
          '先学字母的发音，再学单词——但不用先背字母名。孩子先听到 /b/ 的声音，再看到 ball 这个词，字母和单词就连起来了。',
          '单词让字母有了意思：如果孩子只会背 A、B、C，却不认识 apple、ball，字母就是空的。反过来，认识了几个单词之后，再回头认字母，孩子一下子就明白字母是干什么用的。',
        ],
      },
      {
        heading: '怎么用图片和视频教单词？',
        paragraphs: [
          '一个词配一张图、一段 10 秒视频就够了。做法很简单：指着图说出单词，让孩子跟着读一遍，再指一指身边的实物。',
          '视频的作用是给单词配上声音和画面：孩子听到 ball 的发音，看到球滚来滚去，词和意思就连在一起了。看完视频马上说一说、指一指，比光看有效得多。',
        ],
        bullets: [
          '一次只教一个词，不要一次放十个视频。',
          '家长跟着一起读，孩子才愿意开口。',
          '看完就指一指家里的实物：看到门说 door，拿起杯子说 cup。',
        ],
      },
      {
        heading: '每天学几个词？怎么复习？',
        paragraphs: [
          '每天 2–3 个新词，每次 10 分钟以内。学多了记不住，孩子也不喜欢。',
          '复习比学新词更重要：第二天把昨天的词再指一遍，三天后再复习一次，一周后再过一遍。忘了很正常，忘了就再教一遍，不要批评孩子。',
        ],
        bullets: ['新词：每天 2–3 个。', '复习：第二天、第三天、一周后各一次。', '方式：指认游戏——“Where is the ball?”，让孩子指出来。'],
      },
      {
        heading: '小孩学英文单词要不要背？',
        paragraphs: [
          '不要背。背单词是把词和中文意思硬配对，孩子记住了中文，却不会用英文想。',
          '认词靠的是反复见到：图片里见到、视频里听到、生活里指到。一个词见过十几次，孩子自然就认识了。',
          '如果孩子说得出中文意思，却读不出英文，说明他还处在“认中文”的阶段——多听几遍视频、多指几次实物，英文自己会跟上来。',
          '一句话：单词不是背下来的，是在生活里反复见到的。',
        ],
      },
      {
        heading: '单词学到什么程度算学会了？',
        paragraphs: [
          '孩子听到单词能指出来，看到实物能说出单词，就算学会了。不用会拼写，不用会写字。',
          '2–6 岁的目标是听说和认读：会说 100 个左右常用词、能听懂简单指令，就已经很好了。拼写和书写可以等孩子大一点、手部动作更稳了再开始。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '孩子记不住单词怎么办？',
        answer:
          '记不住很正常。先停下来复习旧词，不要一直加新词。用游戏复习：把三张图片摆出来，问“Where is the cat?”，让孩子指。指对了就表扬，指错了就再教一遍。隔几天再问一次，记得比一次记住更重要。',
      },
      {
        question: '单词要不要写？',
        answer:
          '2–6 岁不用写。先把听说和认读做好：听到能指、看到能说。写字需要手部精细动作，等孩子再大一点、握笔稳了再开始也不晚。',
      },
      {
        question: '中英文混着说好不好？',
        answer:
          '没关系，这是这个年龄很常见的现象。孩子会在两种语言之间切换，慢慢就分开了。家长可以自然地用英文重复一遍孩子说的内容，不用纠正、不用批评。',
      },
      {
        question: '每天看视频学单词可以吗？',
        answer:
          '可以，但要家长一起看、一起说。看完一个 10 秒视频就停下来，指一指、说一说，再看下一个。不要让孩子一个人连续看很久，视频是帮手，不是老师。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/garden-nest-mystery', label: '睡前推理故事：花园里的鸟巢不见了' },
      { path: '/stories/kitchen-cookie-mystery', label: '睡前推理故事：凌晨小厨房的饼干失踪案' },
      { path: '/stories/zoo-overnight-roar', label: '睡前推理故事：动物园过夜，半夜里的吼叫是谁？' },
      { path: '/stories/seaside-overnight-footprints', label: '睡前推理故事：海边过夜，沙滩上的脚印是谁的？' },
      { path: '/stories/forest-overnight-shadow', label: '睡前推理故事：森林里过夜，半夜的影子是谁的？' },
      { path: '/words', label: '单词总表' },
      { path: '/letters', label: '字母 A–Z' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '单词小游戏：听音选图' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 11 日',
  }
}

export async function generateMetadata({ params }: TeachEnglishWordsPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  if (locale !== 'zh') notFound()
  const guide = guideContent()

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: ['zh'],
  })
}

export default async function TeachEnglishWordsPage({ params }: TeachEnglishWordsPageProps) {
  const locale = await resolveLocale(params)
  if (locale !== 'zh') notFound()
  const guide = guideContent()
  const { nav } = getDictionary(locale)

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
            { name: nav.parents, path: localePath(locale, '/parents') },
            { name: guide.breadcrumbName, path: localePath(locale, PAGE_PATH) },
          ],
          faq: [{ question: guide.h1, answer: guide.summary }, ...guide.faq],
          learningResourceType: 'Guide',
          article: { headline: guide.h1, datePublished: DATE_PUBLISHED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
