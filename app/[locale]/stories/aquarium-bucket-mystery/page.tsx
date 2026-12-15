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

type AquariumBucketMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/aquarium-bucket-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：海洋馆大鱼缸边的蓝色小水桶不见了，玻璃上留着一串小小的水印子！家长照着念 12–15 分钟，孩子一边破案一边记住 koi、eel、clam、urchin、tuna、orca 6 个英文词。',
    },
    breadcrumbName: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：koi、eel、clam、urchin、tuna、orca。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '海洋馆里蓝蓝的、凉凉的，大鱼缸边的蓝色小水桶不见了，玻璃上还留着一串小小的水印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：koi（锦鲤）、eel（鳗鱼）、clam（蛤蜊）、urchin（海胆）、tuna（金枪鱼）、orca（虎鲸）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去公园看鱼或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：蓝色小水桶不见了',
        paragraphs: [
          '哗啦——把小毯子裹紧，耳朵竖起来！小男孩跟着妈妈来到海洋馆，工作人员姐姐说，等一会儿可以看喂鱼，装鱼食的蓝色小水桶就放在大鱼缸边。可是走近一看，小水桶不见了！玻璃上还留着一串小小的水印子，一路弯向鱼缸后面。',
          '是谁把小水桶带走了？那串小印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着小印子，把今晚的线索一个一个查清楚吗？记住哦，海洋馆的玻璃不能敲，我们只看不动手。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：红红的锦鲤 —— koi /ˈkɔɪ/ 锦鲤',
        paragraphs: [
          '小男孩先站在浅水池边看。一条红红的锦鲤游过来，尾巴一摆一摆，嘴巴一张一合，好像在等吃的。水印子在池边停了一下，又拐了个弯。',
          '宝贝快看，锦鲤是红色的还是蓝色的？锦鲤游的时候，尾巴是摆来摆去还是直直不动？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——K! K! Koi! /ˈkɔɪ/ 锦鲤！”',
          '来，把双手合起来当小鱼，左右摆一摆，假装游过小池子：“Koi! /ˈkɔɪ/ 锦鲤！”',
          '视频：koi 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/koi',
          '小印子拐弯的地方，石头缝里藏着一条长长的、滑滑的身影。',
        ],
        bullets: [
          '发音避坑：koi /ˈkɔɪ/ 只有一个音节，/ɔɪ/ 从圆嘴滑到咧嘴，不要读成“科伊”两个音节。',
          '延展 1 句日常英语：看鱼时可以对孩子说：“Look at the koi.”（看那条锦鲤。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：长长的鳗鱼 —— eel /ˈil/ 鳗鱼',
        paragraphs: [
          '原来那是一条鳗鱼，长长的像一条小绳子，从石头缝里探出头，又慢慢缩回去。工作人员姐姐笑着说：“鳗鱼一直住在这里，没出去过哦。”',
          '宝贝快猜，鳗鱼的身子是长长的还是圆圆的？鳗鱼喜欢藏在石头缝里还是游到最上面？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Eel! /ˈil/ 鳗鱼！”',
          '来，把手臂伸直，波浪一样扭一扭，假装鳗鱼游过石头：“Eel! /ˈil/ 鳗鱼！”',
          '视频：eel 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/eel',
          '小印子继续往前走，来到一片沙沙的浅滩边，沙子里露出一个小小的壳。',
        ],
        bullets: [
          '发音避坑：eel /ˈil/ 开头的 /i/ 拉长一点，结尾的 /l/ 舌尖顶住上牙龈，不要读成“伊尔”两个音节。',
          '延展 1 句日常英语：指着鳗鱼可以对孩子说：“The eel is long.”（这条鳗鱼很长。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：沙子里的蛤蜊 —— clam /ˈklæm/ 蛤蜊',
        paragraphs: [
          '沙子里藏着一只蛤蜊，壳一张一合，慢慢吐着小泡泡。姐姐说：“蛤蜊住在沙子里，小水桶不在它这里。”',
          '宝贝快想想，蛤蜊的壳是硬硬的还是软软的？蛤蜊张开壳，是想吃东西还是想唱歌？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“小印子一路往大鱼缸后面去了，可是蓝色小水桶到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Clam! /ˈklæm/ 蛤蜊！”',
          '来，把双手合起来当壳，慢慢张开又合上：“Clam! /ˈklæm/ 蛤蜊！”',
          '视频：clam 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/clam',
          '就在这时，小男孩蹲下来仔细看玻璃上的小印子——印子圆圆的，还带着小水珠。',
        ],
        bullets: [
          '发音避坑：clam /ˈklæm/ 开头的 /kl/ 两个音连在一起，中间的 /æ/ 嘴巴张大，不要读成“克拉姆”几个音节。',
          '延展 1 句日常英语：看蛤蜊时可以对孩子说：“The clam is in the sand.”（蛤蜊在沙子里。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：圆圆的海胆 —— urchin /ˈɝtʃən/ 海胆',
        paragraphs: [
          '玻璃后面趴着一只海胆，圆圆的，身上长满小刺，像一个小小的刺球。小印子正好停在海胆的鱼缸边，又往前滑了一段。',
          '宝贝快看，海胆身上是小刺还是羽毛？海胆走路快还是慢？记住哦，海胆的刺不能摸。',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——U! U! Urchin! /ˈɝtʃən/ 海胆！”',
          '来，把双手握成一个小圆球，手指张开当小刺，慢慢滚一滚：“Urchin! /ˈɝtʃən/ 海胆！”',
          '视频：urchin 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/urchin',
          '小男孩顺着水印子往前走，头顶的大鱼缸里，一条大鱼嗖地游了过去。',
        ],
        bullets: [
          '发音避坑：urchin /ˈɝtʃən/ 重音在第一个音节，中间的 /tʃ/ 像“吃”但更轻，不要读成“厄钦”两个硬音节。',
          '延展 1 句日常英语：指着海胆可以对孩子说：“Do not touch the urchin.”（不要摸海胆。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：游得快的金枪鱼 —— tuna /ˈtunə/ 金枪鱼',
        paragraphs: [
          '那是一条金枪鱼，银蓝色的身子游得飞快，一圈又一圈绕着大鱼缸。姐姐说：“金枪鱼要一直游，不能停下来哦。”',
          '宝贝快看，金枪鱼游得快还是慢？金枪鱼和锦鲤，哪个个子更大？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——T! T! Tuna! /ˈtunə/ 金枪鱼！”',
          '来，把双手并起来当大鱼，快速向前游两下：“Tuna! /ˈtunə/ 金枪鱼！”',
          '视频：tuna 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/tuna',
          '水印子一路通向最大的鱼缸，玻璃后面慢慢游来一个黑白相间的大身影，旁边的小门开了一条缝。',
        ],
        bullets: [
          '发音避坑：tuna /ˈtunə/ 重音在第一个音节，结尾的 /ə/ 轻轻带过，不要读成“图纳”两个重音节。',
          '延展 1 句日常英语：看大鱼时可以对孩子说：“The tuna swims fast.”（金枪鱼游得很快。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：大鱼缸边的虎鲸 —— orca /ˈɔrkə/ 虎鲸',
        paragraphs: [
          '找到了！最大的鱼缸里游着一头虎鲸，黑黑的背、白白的肚子。鱼缸边的小门里，工作人员姐姐正提着蓝色小水桶走出来——原来她怕小水桶放在过道上绊倒小朋友，提前把它收进喂食间，提桶时手上的水珠滴在玻璃上，留下一串小印子。海洋馆的案子，破啦！',
          '姐姐笑着说：“小水桶怕绊人，要住在小门里；喂鱼时间到了，我再拿出来。”小男孩站在玻璃前，看虎鲸慢慢游过去，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——O! O! Orca! /ˈɔrkə/ 虎鲸！”',
          '快把双手举过头顶比一个大大的背鳍，再把今晚查到的线索一个一个数出来，大声说：Orca! /ˈɔrkə/ 虎鲸！',
          '视频：orca 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/orca',
        ],
        bullets: [
          '发音避坑：orca /ˈɔrkə/ 重音在第一个音节，中间的 /rk/ 连在一起读，结尾轻轻带过，不要读成“奥尔卡”几个音节。',
          '延展 1 句日常英语：看虎鲸时可以对孩子说：“The orca is big.”（虎鲸很大。）',
        ],
      },
      {
        heading: '大结局：海洋馆大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在大鱼缸前，开始复盘今晚的案子：浅水池里游着红红的（停顿，等娃喊：Koi!），石头缝里藏着长长的（停顿，等娃喊：Eel!），沙子里住着一张一合的（停顿，等娃喊：Clam!），玻璃后面趴着圆圆的（停顿，等娃喊：Urchin!），大鱼缸里嗖嗖游过（停顿，等娃喊：Tuna!），最后在最大的鱼缸边看见了黑白相间的（停顿，等娃喊：Orca!）。',
          '原来没有人拿走小水桶，是姐姐怕它绊人，把它收进小门里啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去公园看鱼或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '锦鲤 koi，鳗鱼 eel；蛤蜊 clam，海胆 urchin；金枪鱼 tuna，虎鲸 orca！',
        ],
        bullets: [
          '第 1 关：koi /ˈkɔɪ/ 锦鲤——浅水池里红红的鱼。',
          '第 2 关：eel /ˈil/ 鳗鱼——石头缝里长长的鱼。',
          '第 3 关：clam /ˈklæm/ 蛤蜊——沙子里一张一合的壳。',
          '第 4 关：urchin /ˈɝtʃən/ 海胆——圆圆带小刺的海胆。',
          '第 5 关：tuna /ˈtunə/ 金枪鱼——大鱼缸里游得快的大鱼。',
          '第 6 关：orca /ˈɔrkə/ 虎鲸——最大鱼缸里黑白相间的虎鲸。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去果园！果树下少了一样东西，泥地上还留着一串小小的印子，是谁在果园里走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢摆尾巴的锦鲤，还是最喜欢比背鳍的虎鲸？下期最想听什么主题（果园 / 海洋馆），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 clam 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小印子一路往大鱼缸后面去了，可是蓝色小水桶到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。koi、eel、clam、urchin、tuna、orca 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/orchard-basket-mystery', label: '果园里，果树下少了一样东西，泥地上的小印子是谁的？' },
      { path: '/stories/bakery-cake-mystery', label: '面包房里，草莓蛋糕不见了，柜台边的小印子是谁的？' },
      { path: '/stories/swimming-pool-mystery', label: '游泳池边，蓝色游泳圈不见了，瓷砖上的湿印子是谁的？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
      { path: '/stories/zoo-overnight-roar', label: '动物园过夜，半夜里的吼叫是谁？' },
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

export async function generateMetadata({ params }: AquariumBucketMysteryPageProps): Promise<Metadata> {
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

export default async function AquariumBucketMysteryPage({ params }: AquariumBucketMysteryPageProps) {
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
