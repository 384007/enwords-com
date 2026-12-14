import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { GuideArticle } from '@/components/guide-article'
import { JsonLd } from '@/components/json-ld'
import { localizeBedtimeStory } from '@/lib/content/bedtime-stories'
import type { GuideContent } from '@/lib/content/guides'
import { getDictionary, resolveLocale } from '@/lib/i18n'
import { CHINESE_LOCALES, localePath } from '@/lib/i18n/config'
import { buildPageMetadata } from '@/lib/i18n/metadata'
import { pageGraph } from '@/lib/seo/schema'

type ParkPicnicMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/park-picnic-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：公园草地的野餐垫上，一包点心不见了，长椅边留着一串小小的印子！家长照着念 12–15 分钟，孩子一边破案一边记住 mat、feather、fern、shrub、hare、snack 6 个英文词。',
    },
    breadcrumbName: '公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：公园草地上，野餐垫上少了一样东西，长椅边的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：mat、feather、fern、shrub、hare、snack。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '公园的草地绿油油的，野餐垫上摆着水杯和水果，可是那一包点心不见了，长椅边的草地上还留着一串小小的印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：mat（垫子）、feather（羽毛）、fern（蕨类植物）、shrub（灌木）、hare（野兔）、snack（点心）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去公园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：野餐垫上的点心不见了',
        paragraphs: [
          '嘘——把小毯子裹紧，耳朵竖起来！小男孩和妈妈在公园草地上铺好野餐垫，刚去洗了个手回来——咦？垫子上的一包点心不见了！长椅边的草地上，还留着一串小小的印子，一步一步往花丛那边去。',
          '是谁把点心带走了？那串小印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着小印子，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：被掀起一角的野餐垫 —— mat /ˈmæt/ 垫子',
        paragraphs: [
          '小印子先绕到野餐垫边。垫子的一角被掀了起来，上面还沾着几粒点心碎屑，像被什么小东西轻轻拽过。',
          '宝贝快看，垫子是铺在地上的，还是挂在墙上的？坐在垫子上的时候，鞋子要脱在垫子外面还是里面？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——M! M! Mat! /ˈmæt/ 垫子！”',
          '来，把双手在身前摊平，假装把野餐垫铺得平平的，再拍一拍：“Mat! /ˈmæt/ 垫子！”',
          '视频：mat 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/mat',
          '小印子离开野餐垫，一步一步往长椅那边去。长椅下面，好像飘着一样轻飘飘的东西。',
        ],
        bullets: [
          '发音避坑：mat /ˈmæt/ 中间的 /æ/ 嘴巴张大、短促有力，结尾的 /t/ 轻轻收住，不要读成“麦特”两个音节。',
          '延展 1 句日常英语：铺垫子时可以对孩子说：“Sit on the mat.”（坐在垫子上。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：长椅边飘着的羽毛 —— feather /ˈfeðər/ 羽毛',
        paragraphs: [
          '原来是一根羽毛！羽毛卡在长椅边的草叶上，风一吹就轻轻晃。羽毛旁边，也有一串小印子。看来带走点心的小家伙，经过长椅的时候，还惊起了一只小鸟。',
          '宝贝快想想，羽毛长在谁的身上？羽毛摸起来是软软的，还是硬硬的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Feather! /ˈfeðər/ 羽毛！”',
          '来，伸出一只手，假装捏着一根羽毛，轻轻吹一口气，让它慢慢飘：“Feather! /ˈfeðər/ 羽毛！”',
          '视频：feather 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/feather',
          '小男孩把羽毛轻轻放回草地上，顺着小印子继续走。花丛边上，有一丛叶子长得像小羽毛一样，一片一片展开着。',
        ],
        bullets: [
          '发音避坑：feather /ˈfeðər/ 中间的 /ð/ 舌尖轻触上牙、带一点振动，不要读成“费瑟”两个音节。',
          '延展 1 句日常英语：看见羽毛时可以对孩子说：“Look at the feather.”（看那根羽毛。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：花丛边像羽毛的叶子 —— fern /ˈfɜːrn/ 蕨类植物',
        paragraphs: [
          '那是蕨类植物！它的叶子细细长长，像一根根绿色的小羽毛。蕨叶下面，草被压出了一条小小的路，小印子正好顺着这条路往前去。',
          '宝贝快看，蕨叶像不像一根绿色的羽毛？它长在阴凉的地方，还是大太阳底下？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“小印子钻进了花丛，可是点心到底被谁带走了？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fern! /ˈfɜːrn/ 蕨类植物！”',
          '来，把双手举到头顶，手指张开，假装自己是一丛展开的蕨叶，轻轻摇一摇：“Fern! /ˈfɜːrn/ 蕨类植物！”',
          '视频：fern 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fern',
          '小印子穿过蕨叶，一步一步往一丛矮矮的灌木那边去。灌木后面，传来窸窸窣窣的声音。',
        ],
        bullets: [
          '发音避坑：fern /ˈfɜːrn/ 中间的 /ɜːr/ 嘴巴放松、舌头微微卷起，结尾的 /n/ 收住，不要读成“芬”那样短。',
          '延展 1 句日常英语：在公园看见蕨叶时可以对孩子说：“The fern is green.”（蕨叶是绿色的。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：窸窸窣窣的灌木 —— shrub /ˈʃrʌb/ 灌木',
        paragraphs: [
          '小男孩踮起脚尖，轻轻走近那丛灌木。灌木不高，枝叶密密的，叶子还在轻轻晃，好像有什么小东西刚从里面钻过去。灌木下面的草地上，小印子变得又密又乱。',
          '宝贝快猜猜，灌木后面藏着什么？它会是一只小猫，还是一只小鸟？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Shrub! /ˈʃrʌb/ 灌木！”',
          '来，把双手举在身前，手指弯弯的，假装自己是一丛矮矮的灌木，再轻轻晃一晃：“Shrub! /ˈʃrʌb/ 灌木！”',
          '视频：shrub 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/shrub',
          '就在这时，灌木后面“嗖”地窜出一个长耳朵的身影，蹦蹦跳跳地停在草地中间，回头看了小男孩一眼。',
        ],
        bullets: [
          '发音避坑：shrub /ˈʃrʌb/ 开头的 /ʃr/ 两个音连在一起读，结尾的 /b/ 轻轻收住，不要读成“十拉布”几个音节。',
          '延展 1 句日常英语：路过灌木时可以对孩子说：“Hide behind the shrub.”（躲在灌木后面。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：长耳朵的小家伙 —— hare /ˈheər/ 野兔',
        paragraphs: [
          '是一只野兔！它长着长长的耳朵，嘴边还沾着一粒点心碎屑。原来它闻到了点心的香味，悄悄跑到野餐垫边，把那一包点心拖走了；它跑过长椅，惊起了小鸟，留下一根羽毛，又穿过蕨叶，躲进了灌木后面。',
          '宝贝快看，野兔的耳朵长还是短？野兔跑起来是慢慢走，还是蹦蹦跳跳？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——H! H! Hare! /ˈheər/ 野兔！”',
          '来，把双手举到头顶，竖起两根手指当长耳朵，再原地轻轻蹦两下：“Hare! /ˈheər/ 野兔！”',
          '视频：hare 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/hare',
          '野兔蹦走了，可是那包点心呢？灌木下面的草地上，好像露着一个小角。',
        ],
        bullets: [
          '发音避坑：hare /ˈheər/ 开头的 /h/ 轻轻送气，中间的 /eər/ 从嘴巴微张滑到放松收住，不要读成“黑儿”两个音节。',
          '延展 1 句日常英语：看见野兔时可以对孩子说：“The hare can hop.”（野兔会蹦跳。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：灌木下找到的点心 —— snack /ˈsnæk/ 点心',
        paragraphs: [
          '小男孩拨开灌木下面的草——找到了！那包点心就躺在那里，包装还没有拆开，只是边角被拖得皱皱的。原来野兔闻到香味，把点心拖到灌木后面，却咬不开包装，只好把碎屑蹭了一嘴。公园草地的案子，破啦！',
          '妈妈把点心收进包里，说：“在公园吃东西，要把食物收好，也不要喂野生动物，远远看看它们就好。”小男孩点点头，朝野兔跑走的方向挥了挥手。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Snack! /ˈsnæk/ 点心！”',
          '快伸出双手，假装捧着一包点心，再把今晚查到的线索一个一个数出来，大声说：Snack! /ˈsnæk/ 点心！',
          '视频：snack 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/snack',
        ],
        bullets: [
          '发音避坑：snack /ˈsnæk/ 开头的 /sn/ 两个音连在一起读，中间的 /æ/ 嘴巴张大，结尾的 /k/ 轻轻收住，不要读成“死奈克”几个音节。',
          '延展 1 句日常英语：吃点心时可以对孩子说：“Time for a snack.”（吃点心的时间到啦。）',
        ],
      },
      {
        heading: '大结局：公园草地大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩回到野餐边，开始复盘今晚的案子：点心从（停顿，等娃喊：Mat!）上被拖走，经过长椅惊起小鸟，留下一根（停顿，等娃喊：Feather!），又穿过花丛边的（停顿，等娃喊：Fern!），躲进矮矮的（停顿，等娃喊：Shrub!）后面，原来是长耳朵的（停顿，等娃喊：Hare!）闻到了香味，最后在灌木下找到了没拆开的（停顿，等娃喊：Snack!）。',
          '原来没有人偷走点心，是野兔的鼻子太灵啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去公园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '垫子平平 mat，羽毛飘飘 feather；蕨叶展开 fern，灌木矮矮 shrub；野兔蹦蹦 hare，点心香香 snack！',
        ],
        bullets: [
          '第 1 关：mat /ˈmæt/ 垫子——被掀起一角、沾着碎屑的野餐垫。',
          '第 2 关：feather /ˈfeðər/ 羽毛——长椅边草叶上卡着的羽毛。',
          '第 3 关：fern /ˈfɜːrn/ 蕨类植物——花丛边像绿色羽毛的叶子。',
          '第 4 关：shrub /ˈʃrʌb/ 灌木——窸窸窣窣、藏着小家伙的矮灌木。',
          '第 5 关：hare /ˈheər/ 野兔——长耳朵、嘴边沾着碎屑的野兔。',
          '第 6 关：snack /ˈsnæk/ 点心——灌木下找到的、还没拆开的点心。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去图书馆！书架边少了一样东西，窗边还留着一串小小的印子，是谁在图书馆里走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢学野兔蹦跳，还是最喜欢假装吹羽毛？下期最想听什么主题（图书馆 / 游泳池），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标识：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词的 10 秒小视频都已上线，在各自的站内单词页播放（见各关链接），本页不使用未经核实的视频链接。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 fern 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小印子钻进了花丛，可是点心到底被谁带走了？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。mat、feather、fern、shrub、hare、snack 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/library-letter-mystery', label: '图书馆里，书架边少了一封信，窗边的小印子是谁的？' },
      { path: '/stories/kindergarten-classroom-mystery', label: '放学后的幼儿园，教室里少了一样东西，窗边的小印子是谁的？' },
      { path: '/stories/morning-market-footprints-mystery', label: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？' },
      { path: '/stories/garden-nest-mystery', label: '花园里的鸟巢不见了' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-enlightenment', label: '儿童英语启蒙：0 基础从哪里开始' },
      { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
      { path: '/phonics-for-kids', label: '儿童自然拼读入门' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 15 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: ParkPicnicMysteryPageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  if (!CHINESE_LOCALES.includes(locale)) notFound()
  const guide = localizeBedtimeStory(guideContent(), locale)

  return buildPageMetadata({
    locale,
    path: PAGE_PATH,
    title: guide.meta.title,
    description: guide.meta.description,
    locales: CHINESE_LOCALES,
  })
}

export default async function ParkPicnicMysteryPage({ params }: ParkPicnicMysteryPageProps) {
  const locale = await resolveLocale(params)
  if (!CHINESE_LOCALES.includes(locale)) notFound()
  const guide = localizeBedtimeStory(guideContent(), locale)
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
            { name: nav.stories, path: localePath(locale, '/stories') },
            { name: guide.breadcrumbName, path: localePath(locale, PAGE_PATH) },
          ],
          faq: [{ question: guide.h1, answer: guide.summary }, ...guide.faq],
          article: { headline: guide.h1, datePublished: DATE_PUBLISHED },
        })}
      />
      <GuideArticle guide={guide} locale={locale} />
    </>
  )
}
