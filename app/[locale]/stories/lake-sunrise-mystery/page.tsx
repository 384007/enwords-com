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

type LakeSunriseMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/lake-sunrise-mystery'
const DATE_PUBLISHED = '2026-12-16'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：湖边清晨，岸边少了一样东西，小小的脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：清晨的湖边，长椅上的小草帽不见了，岸边留着一串小小的脚印！家长照着念 12–15 分钟，孩子一边破案一边记住 lark、goose、swan、heron、egret、isle 6 个英文词。',
    },
    breadcrumbName: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：湖边清晨，岸边少了一样东西，小小的脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：lark、goose、swan、heron、egret、isle。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '清晨的湖边，昨晚放在长椅上的小草帽不见了，岸边还留着一串小小的脚印！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：lark（云雀）、goose（鹅）、swan（天鹅）、heron（苍鹭）、egret（白鹭）、isle（小岛）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天出门或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小草帽不见了',
        paragraphs: [
          '天刚蒙蒙亮，湖边静悄悄的。小男孩牵着妈妈的手来到湖边，昨晚他把小草帽放在长椅上，说好今天清晨来看日出时再戴。可是走近一看，小草帽不见了！岸边的湿泥上还留着一串小小的脚印，一路弯向水边。',
          '是谁把小草帽带走了？那串小脚印又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着脚印，把今晚的线索一个一个查清楚吗？记住哦，湖边要牵好大人的手，只站在岸上看，不跑到水边去。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：天刚亮就唱歌的云雀 —— lark /ˈlɑrk/ 云雀',
        paragraphs: [
          '小男孩先站在岸边听。天刚亮，一只云雀飞上高高的天空，唱起清亮的歌，好像在喊：“起床啦，太阳要出来啦！”',
          '宝贝快听，云雀在什么时候唱歌？它飞得高还是低？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——L! L! Lark! /ˈlɑrk/ 云雀！”',
          '来，把双手当小翅膀，轻轻扇一扇，越扇越高：“Lark! /ˈlɑrk/ 云雀！”',
          '视频：lark 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/lark',
          '脚印拐弯的地方，传来“嘎——嘎——”的叫声。',
        ],
        bullets: [
          '发音避坑：lark /ˈlɑrk/ 只有一个音节，中间的音要张大嘴巴读，不要读成“拉克”两个音节。',
          '延展 1 句日常英语：听见鸟叫可以对孩子说：“The lark sings at dawn.”（云雀在清晨唱歌。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：摇摇摆摆走路的鹅 —— goose /ˈɡus/ 鹅',
        paragraphs: [
          '原来是一只鹅，伸着长长的脖子，摇摇摆摆地走过岸边，在湿泥上留下一串扁扁的小脚印。妈妈笑着说：“鹅的脚印是扁的，和我们要找的脚印不一样。”',
          '宝贝快猜，鹅走路是什么样子的？鹅的脚印是什么形状的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Goose! /ˈɡus/ 鹅！”',
          '来，把脖子伸得长长的，摇摇摆摆走两步：“Goose! /ˈɡus/ 鹅！”',
          '视频：goose 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/goose',
          '脚印继续往前走，湖面上慢慢游来一个白白的影子。',
        ],
        bullets: [
          '发音避坑：goose /ˈɡus/ 只有一个音节，结尾的 /s/ 要轻轻送气，不要读成“古斯”两个音节。',
          '延展 1 句日常英语：看见鹅可以对孩子说：“The goose swims on the pond.”（鹅在池塘上游泳。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：白白的、脖子弯弯的天鹅 —— swan /ˈswɑn/ 天鹅',
        paragraphs: [
          '那是一只天鹅，全身白白的，脖子弯成一个漂亮的弯，慢慢地游过湖面，一点声音也没有。妈妈说：“天鹅游泳的时候很安静，我们也轻轻地看，不大声吵它。”',
          '宝贝快想想，天鹅的脖子是什么形状的？天鹅是什么颜色的？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“脚印一路往湖边去了，可是小草帽到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Swan! /ˈswɑn/ 天鹅！”',
          '来，把一只手臂弯成弯弯的脖子，慢慢向前游：“Swan! /ˈswɑn/ 天鹅！”',
          '视频：swan 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/swan',
          '就在这时，小男孩低头仔细看地上的脚印——印子小小的，边上还沾着几根细细的草。',
        ],
        bullets: [
          '发音避坑：swan /ˈswɑn/ 只有一个音节，开头的 /sw/ 要连在一起读，不要读成“斯旺”两个音节。',
          '延展 1 句日常英语：看天鹅时可以对孩子说：“The swan glides on the lake.”（天鹅在湖面上滑行。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：站在浅水里不动的苍鹭 —— heron /ˈhɛrən/ 苍鹭',
        paragraphs: [
          '浅水边站着一只苍鹭，灰灰的，腿细细长长的，一动也不动地盯着水面。妈妈小声说：“苍鹭在等小鱼游过来，它站得越稳，越容易等到。”',
          '宝贝快看，苍鹭的腿是什么样子的？它站在水里做什么？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——H! H! Heron! /ˈhɛrən/ 苍鹭！”',
          '来，单脚站好，一动也不动，数到三：“Heron! /ˈhɛrən/ 苍鹭！”',
          '视频：heron 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/heron',
          '小男孩顺着脚印往前走，看见浅水边还有一个白白的影子。',
        ],
        bullets: [
          '发音避坑：heron /ˈhɛrən/ 重音在第一个音节，结尾轻轻带过，不要把两个音节读得一样重。',
          '延展 1 句日常英语：看苍鹭时可以对孩子说：“The heron stands still.”（苍鹭站得一动不动。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：白白的白鹭 —— egret /ˈɛɡrət/ 白鹭',
        paragraphs: [
          '那是一只白鹭，全身雪白，站在浅水里，影子清清楚楚地照在水面上。妈妈说：“白鹭和苍鹭长得有点像，可是白鹭是白色的，苍鹭是灰色的。”',
          '宝贝快看，白鹭是什么颜色的？它和苍鹭哪里不一样？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Egret! /ˈɛɡrət/ 白鹭！”',
          '来，把双臂轻轻张开当白白的翅膀，慢慢落下来：“Egret! /ˈɛɡrət/ 白鹭！”',
          '视频：egret 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/egret',
          '脚印一路通向湖边的小亭子，亭子后面，太阳正慢慢升起来。',
        ],
        bullets: [
          '发音避坑：egret /ˈɛɡrət/ 重音在第一个音节，中间的 /ɡr/ 要连在一起读，结尾轻轻带过。',
          '延展 1 句日常英语：看白鹭时可以对孩子说：“The egret is white.”（白鹭是白色的。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：湖中间的小岛 —— isle /ˈaɪl/ 小岛',
        paragraphs: [
          '找到了！太阳从湖中间的小岛后面慢慢升起来，金色的光洒满湖面。小亭子里，爷爷正拿着小草帽走出来——原来清晨露水重，爷爷怕小草帽被打湿，提前把它收进小亭子；他穿着雨靴走过岸边，在湿泥上留下一串小小的脚印。湖边的案子，破啦！',
          '爷爷笑着把小草帽戴到小男孩头上：“草帽干干的，正好戴着看日出。”小男孩牵着妈妈的手站在岸边，看着太阳从小岛后面升起来，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——I! I! Isle! /ˈaɪl/ 小岛！”',
          '快把双手做成一轮圆圆的太阳，从“小岛”后面慢慢升起来，再把今晚查到的线索一个一个数出来，大声说：Isle! /ˈaɪl/ 小岛！',
          '视频：isle 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/isle',
        ],
        bullets: [
          '发音避坑：isle /ˈaɪl/ 只有一个音节，中间的 s 不发音，不要读出 s 的声音。',
          '延展 1 句日常英语：看小岛时可以对孩子说：“The sun rises behind the isle.”（太阳从小岛后面升起来。）',
        ],
      },
      {
        heading: '大结局：湖边大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在湖边，开始复盘今晚的案子：天刚亮就唱歌的是（停顿，等娃喊：Lark!），摇摇摆摆走路的是（停顿，等娃喊：Goose!），白白的、脖子弯弯的是（停顿，等娃喊：Swan!），站在浅水里不动的是（停顿，等娃喊：Heron!），白白的、影子照在水面上的是（停顿，等娃喊：Egret!），最后太阳从后面升起来的是（停顿，等娃喊：Isle!）。',
          '原来没有人拿走小草帽，是爷爷怕露水打湿它，提前收起来啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天出门或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '云雀 lark，鹅 goose；天鹅 swan，苍鹭 heron；白鹭 egret，小岛 isle！',
        ],
        bullets: [
          '第 1 关：lark /ˈlɑrk/ 云雀——天刚亮就唱歌的云雀。',
          '第 2 关：goose /ˈɡus/ 鹅——摇摇摆摆走路的鹅。',
          '第 3 关：swan /ˈswɑn/ 天鹅——白白的、脖子弯弯的天鹅。',
          '第 4 关：heron /ˈhɛrən/ 苍鹭——站在浅水里不动的苍鹭。',
          '第 5 关：egret /ˈɛɡrət/ 白鹭——白白的白鹭。',
          '第 6 关：isle /ˈaɪl/ 小岛——湖中间的小岛。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去小溪边玩水！溪边少了一样东西，石头上还留着一串小小的湿印子，是谁在溪边走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢天刚亮就唱歌的云雀，还是最喜欢白白的、脖子弯弯的天鹅？下期最想听什么主题（小溪边 / 湖边），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标注：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词的 10 秒小视频都已上线，在各自的站内单词页播放（见各关链接），本页不使用未经核实的视频链接。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 swan 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“脚印一路往湖边去了，可是小草帽到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。lark、goose、swan、heron、egret、isle 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/stream-stone-mystery', label: '小溪边，石头上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/mountain-cabin-mystery', label: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？' },
      { path: '/stories/dock-boat-mystery', label: '码头边，木板上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/vegetable-garden-mystery', label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？' },
      { path: '/stories/orchard-basket-mystery', label: '果园里，果树下少了一样东西，泥地上的小印子是谁的？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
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
    updatedLabel: '最后更新：2026 年 12 月 16 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: LakeSunriseMysteryPageProps): Promise<Metadata> {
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

export default async function LakeSunriseMysteryPage({ params }: LakeSunriseMysteryPageProps) {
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
