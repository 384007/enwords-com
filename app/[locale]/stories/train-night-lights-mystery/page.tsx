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

type TrainNightLightsMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/train-night-lights-mystery'
const DATE_PUBLISHED = '2026-12-13'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：坐火车去远方，窗外一串小灯是谁在跟着跑？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小男孩坐夜火车去远方，窗外飘过一串亮亮的小灯，好像一直跟着火车跑！家长照着念 12–15 分钟，孩子一边破案一边记住 bag、taxi、bus、car、van、moon 6 个英文词。',
    },
    breadcrumbName: '坐火车去远方，窗外一串小灯是谁在跟着跑？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：坐火车去远方，窗外一串小灯是谁在跟着跑？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：bag、taxi、bus、car、van、moon。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '夜火车哐当哐当，窗外黑黑的，忽然飘过一串亮亮的小灯，一盏、两盏、三盏……好像一直跟着火车跑！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：bag（包）、taxi（出租车）、bus（公交车）、car（汽车）、van（货车）、moon（月亮）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：窗外的小灯跟着火车跑',
        paragraphs: [
          '嘘——把小毯子裹紧，耳朵竖起来！今天晚上，小男孩坐上了去远方的夜火车。车厢里暖暖的，窗外黑黑的，只有远处的小房子亮着一点点灯。忽然——一串亮亮的小灯从窗外飘了过去，一盏、两盏、三盏，还排着队，好像在跟着火车一起跑！',
          '小男孩一下子坐直了：小灯怎么会自己跑呢？是谁在窗外跟着火车？宝贝，你愿意当他的小助手，趴在车窗边，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：座位旁鼓鼓的小包 —— bag /ˈbæɡ/ 包',
        paragraphs: [
          '查案之前，先看看小男孩的座位旁边：放着一个鼓鼓的小包，里面装着水杯、小饼干，还有他最喜欢的玩具车。包拉链上挂着一个小小的反光牌，车厢灯一照，亮亮的。',
          '宝贝快看，你出门时的小包里都装什么？是水杯，还是小饼干？包是鼓鼓的，还是扁扁的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Bag! /ˈbæɡ/ 包！”',
          '来，把双手假装拎起一个小包，轻轻晃一晃，再背到肩膀上：“Bag! /ˈbæɡ/ 包！”',
          '视频：bag 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/bag',
          '就在这时，窗外又飘过一盏小灯，黄黄的，还一闪一闪。小男孩把脸贴近车窗，仔细一看——小灯下面，好像有一辆黄色的车！',
        ],
        bullets: [
          '发音避坑：bag /ˈbæɡ/ 中间的 /æ/ 嘴巴张大，像轻轻说“诶”再张大一点；结尾的 /ɡ/ 轻轻收住，不要读成“拜格”。',
          '延展 1 句日常英语：出门前可以对孩子说：“Take your bag.”（拿好你的包。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：窗外黄黄的小车 —— taxi /ˈtæksi/ 出租车',
        paragraphs: [
          '原来火车轨道旁边有一条公路！一辆黄色的出租车正开在公路上，车顶的小灯亮亮的，车灯把前面的路照得清清楚楚。火车开得快，出租车也开得不慢，所以小灯看起来就像在跟着火车跑。',
          '宝贝快想想，出租车是什么颜色的？你坐过出租车吗？它车顶的小灯亮起来，是什么意思呢？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——T! T! Taxi! /ˈtæksi/ 出租车！”',
          '来，把一只手举高高，假装招手拦车，再轻轻挥一挥：“Taxi! /ˈtæksi/ 出租车！”',
          '视频：taxi 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/taxi',
          '出租车开过去了，可是后面又来了一串更长的小灯，一排窗户亮亮的，像一条会发光的长龙！',
        ],
        bullets: [
          '发音避坑：taxi /ˈtæksi/ 第一个音节嘴巴张大读 /tæ/，后面轻轻带过 /ksi/，不要读成“塔克西”三个重音。',
          '延展 1 句日常英语：在路上看到出租车时，可以指着说：“Look, a taxi!”（看，一辆出租车！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：一排窗户亮亮的长龙 —— bus /ˈbʌs/ 公交车',
        paragraphs: [
          '是一辆公交车！它长长的，窗户一排一排亮着灯，里面坐着下班回家的人。公交车开过一个小站，慢慢停下来，又慢慢开起来，小灯也跟着一停一走。',
          '宝贝快数数，公交车有几扇窗户？它比出租车长，还是短？坐公交车的时候，你喜欢坐靠窗的位置吗？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“小灯原来是公路上的车，可是还有一盏最大的灯，一直挂在天上跟着火车，那又是什么？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Bus! /ˈbʌs/ 公交车！”',
          '来，把双手握成一个大大的方向盘，左右轻轻转一转：“Bus! /ˈbʌs/ 公交车！”',
          '视频：bus 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/bus',
          '公交车开远了，公路上又亮起两盏圆圆的车灯，这一次的车小小的，跑得可快了！',
        ],
        bullets: [
          '发音避坑：bus /ˈbʌs/ 中间的 /ʌ/ 嘴型放松、短促，像轻轻说“啊”但更短；结尾的 /s/ 轻轻送气，不要读成“巴士”两个音节。',
          '延展 1 句日常英语：等公交车时，可以对孩子说：“The bus is coming.”（公交车来啦。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：公路上跑得快快的小车 —— car /ˈkɑr/ 汽车',
        paragraphs: [
          '是一辆小汽车！它红红的，两盏车灯圆圆的，像两只亮亮的眼睛。小汽车在公路上跑，火车在轨道上跑，一会儿小汽车在前面，一会儿火车又追了上来，像在比赛谁跑得快。',
          '宝贝快猜猜，最后谁会赢？小汽车有几个轮子？它的车灯为什么晚上要亮起来？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Car! /ˈkɑr/ 汽车！”',
          '来，把双手握成方向盘，嘴里轻轻发出“嘀嘀”的声音：“Car! /ˈkɑr/ 汽车！”',
          '视频：car 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/car',
          '小汽车拐弯开走了。没过多久，公路上又出现一辆方方的大车，肚子鼓鼓的，好像装满了东西！',
        ],
        bullets: [
          '发音避坑：car /ˈkɑr/ 中间的 /ɑ/ 嘴巴张大、拉长一点，结尾轻轻卷舌带过 /r/，不要读成“卡尔”两个音节。',
          '延展 1 句日常英语：看到自家或路边的汽车时，可以说：“Our car is red.”（我们的汽车是红色的。）颜色可以换成孩子看到的那一辆。',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：肚子鼓鼓的大车 —— van /ˈvæn/ 货车',
        paragraphs: [
          '是一辆货车！它方方的、长长的，后面装着满满的箱子，要把东西送到远方的小镇去。货车开得稳稳的，车灯照着前面的路，一盏一盏路灯从它身边飘过去。',
          '宝贝快想想，货车肚子里装的会是什么？是玩具，还是水果？它比小汽车大，还是小？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——V! V! Van! /ˈvæn/ 货车！”',
          '来，把双手在身前画一个大大的方框，假装抱着一个大箱子：“Van! /ˈvæn/ 货车！”',
          '视频：van 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/van',
          '货车也开远了，公路安静下来。可是小男孩抬头一看——天上还有一盏最大的灯，圆圆的、亮亮的，从出发到现在，一直跟着火车，从来没有掉队！',
        ],
        bullets: [
          '发音避坑：van /ˈvæn/ 开头的 /v/ 上牙轻轻碰下唇、送一点气，中间嘴巴张大读 /æ/，不要读成“万”。',
          '延展 1 句日常英语：看到送货的车时，可以对孩子说：“The van brings boxes.”（货车把箱子送来啦。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：天上一直跟着火车的大灯 —— moon /ˈmun/ 月亮',
        paragraphs: [
          '原来是月亮！它圆圆的挂在天上，火车开到哪里，它就好像跟到哪里。其实月亮离我们很远很远，火车跑了好久好久，它看起来还是在同一个地方，所以就像一直陪着火车跑一样。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——M! M! Moon! /ˈmun/ 月亮！”',
          '快把双手举过头顶，画一个大大的圆，再把今晚查到的线索一个一个数出来，大声说：Moon! /ˈmun/ 月亮！',
          '视频：moon 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/moon',
        ],
        bullets: [
          '发音避坑：moon /ˈmun/ 中间的 /u/ 嘴唇收圆、拉长一点，结尾的 /n/ 舌尖顶住上齿收住，不要读成“木恩”两个音节。',
          '延展 1 句日常英语：晚上看到月亮时，可以对孩子说：“Look at the moon.”（看月亮。）',
        ],
      },
      {
        heading: '大结局：夜火车小灯大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '火车哐当哐当往前开，小男孩开始复盘今晚的案子：座位旁鼓鼓的小（停顿，等娃喊：Bag!），窗外黄黄的（停顿，等娃喊：Taxi!），一排窗户亮亮的长龙是（停顿，等娃喊：Bus!），公路上跑得快快的小（停顿，等娃喊：Car!），肚子鼓鼓的大（停顿，等娃喊：Van!），还有天上一直跟着火车的大灯——（停顿，等娃喊：Moon!）。',
          '原来窗外的小灯根本不是什么神秘的东西——是公路上回家的车，和一直陪着火车的月亮。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '小包鼓鼓 bag，出租黄黄 taxi；公交长长 bus，汽车快快 car；货车方方 van，月亮圆圆 moon！',
        ],
        bullets: [
          '第 1 关：bag /ˈbæɡ/ 包——座位旁鼓鼓的、装着水杯和小饼干的包。',
          '第 2 关：taxi /ˈtæksi/ 出租车——公路上车顶小灯亮亮的黄色出租车。',
          '第 3 关：bus /ˈbʌs/ 公交车——一排窗户亮亮的、像长龙的公交车。',
          '第 4 关：car /ˈkɑr/ 汽车——两盏圆车灯、和火车比赛的小汽车。',
          '第 5 关：van /ˈvæn/ 货车——肚子鼓鼓、装满箱子的方方货车。',
          '第 6 关：moon /ˈmun/ 月亮——天上圆圆的、一直陪着火车的月亮。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去雪地里过夜！半夜里，雪地上出现一串小小的脚印，一步一步走到小木屋门口，是谁来敲门了？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是最喜欢当开公交车的大司机，还是最喜欢画圆圆的月亮？下期最想听什么主题（雪地 / 海边），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 bus 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小灯原来是公路上的车，可是天上那盏最大的灯是什么？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。bag、taxi、bus、car、van、moon 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/farm-barn-mystery', label: '农场过夜，谷仓门半夜自己开了？' },
      { path: '/stories/rooftop-starlight-mystery', label: '屋顶上看星星，拖着尾巴的光是谁？' },
      { path: '/stories/zoo-overnight-roar', label: '动物园过夜，半夜里的吼叫是谁？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
      { path: '/phonics-for-kids', label: '儿童自然拼读入门' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 13 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: TrainNightLightsMysteryPageProps): Promise<Metadata> {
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

export default async function TrainNightLightsMysteryPage({ params }: TrainNightLightsMysteryPageProps) {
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
