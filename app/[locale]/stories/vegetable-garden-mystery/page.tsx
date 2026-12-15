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

type VegetableGardenMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/vegetable-garden-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：菜园里，菜地边少了一样东西，泥土上的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：菜园菜地边的小水壶不见了，泥土上留着一串小小的印子！家长照着念 12–15 分钟，孩子一边破案一边记住 kale、beet、okra、pea、zucchini、gourd 6 个英文词。',
    },
    breadcrumbName: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：菜园里，菜地边少了一样东西，泥土上的小印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：kale、beet、okra、pea、zucchini、gourd。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '菜园里绿绿的、香香的，菜地边给菜浇水的小水壶不见了，泥土上还留着一串小小的印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：kale（羽衣甘蓝）、beet（甜菜）、okra（秋葵）、pea（豌豆）、zucchini（西葫芦）、gourd（葫芦）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃饭或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小水壶不见了',
        paragraphs: [
          '沙沙——把小毯子裹紧，耳朵竖起来！小男孩跟着妈妈来到菜园，奶奶说，给菜浇水的小水壶就放在菜地边。可是走近一看，小水壶不见了！泥土上还留着一串小小的印子，一路弯向菜地里面。',
          '是谁把小水壶带走了？那串小印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着小印子，把今晚的线索一个一个查清楚吗？记住哦，菜没洗不能吃，我们只看不动嘴。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：卷卷的羽衣甘蓝 —— kale /keɪl/ 羽衣甘蓝',
        paragraphs: [
          '小男孩先站在菜地边看。一排羽衣甘蓝绿绿的，叶子卷卷的，像一把把小扇子。泥土上的小印子在羽衣甘蓝边停了一下，又拐了个弯。',
          '宝贝快看，羽衣甘蓝的叶子是卷卷的还是平平的？它是什么颜色？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——K! K! Kale! /keɪl/ 羽衣甘蓝！”',
          '来，把双手张开当卷卷的叶子，轻轻扇一扇：“Kale! /keɪl/ 羽衣甘蓝！”',
          '视频：kale 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/kale',
          '小印子拐弯的地方，土里露出一点红红的颜色。',
        ],
        bullets: [
          '发音避坑：kale /keɪl/ 中间的 /eɪ/ 从张嘴滑到咧嘴，结尾的 /l/ 舌尖顶住上牙龈，不要读成“开欧”两个音节。',
          '延展 1 句日常英语：指着羽衣甘蓝可以对孩子说：“The kale is green.”（羽衣甘蓝是绿色的。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：红红的甜菜 —— beet /ˈbit/ 甜菜',
        paragraphs: [
          '原来土里藏着甜菜，红红的、圆圆的，一半露在外面。奶奶笑着说：“甜菜住在土里，还没到拔它的时候哦。”',
          '宝贝快猜，甜菜长在土里还是树上？甜菜是什么颜色？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Beet! /ˈbit/ 甜菜！”',
          '来，蹲下来把双手握成一个圆圆的甜菜，慢慢从土里“拔”出来：“Beet! /ˈbit/ 甜菜！”',
          '视频：beet 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/beet',
          '小印子继续往前走，来到一排高高的菜边，枝上垂着尖尖的小果子。',
        ],
        bullets: [
          '发音避坑：beet /ˈbit/ 中间的 /i/ 拉长一点，结尾的 /t/ 轻轻收住，不要读成“比特”两个音节。',
          '延展 1 句日常英语：看甜菜时可以对孩子说：“The beet is red.”（甜菜是红色的。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：尖尖的秋葵 —— okra /ˈoʊkrə/ 秋葵',
        paragraphs: [
          '高高的菜枝上垂着秋葵，绿绿的、尖尖的，像一根根小小的手指。奶奶说：“秋葵要长大一点才能摘，小水壶不在它这里。”',
          '宝贝快想想，秋葵是尖尖的还是圆圆的？秋葵长得高还是低？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“小印子一路往菜地里面去了，可是小水壶到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——O! O! Okra! /ˈoʊkrə/ 秋葵！”',
          '来，把一根手指竖起来当尖尖的秋葵，轻轻晃一晃：“Okra! /ˈoʊkrə/ 秋葵！”',
          '视频：okra 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/okra',
          '就在这时，小男孩蹲下来仔细看泥土上的小印子——印子圆圆的，边上还滚着一颗小小的豆子。',
        ],
        bullets: [
          '发音避坑：okra /ˈoʊkrə/ 重音在第一个音节，结尾的 /krə/ 轻轻带过，不要读成“奥克拉”几个重音节。',
          '延展 1 句日常英语：指着秋葵可以对孩子说：“The okra is long.”（秋葵长长的。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：小小的豌豆 —— pea /ˈpi/ 豌豆',
        paragraphs: [
          '泥土边滚着一颗豌豆，小小的、绿绿的，好像刚从豆荚里掉出来。小印子正好停在豌豆边，又往前走了一段。',
          '宝贝快看，豌豆是什么颜色？豌豆和甜菜，哪个个子更小？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——P! P! Pea! /ˈpi/ 豌豆！”',
          '来，把手指捏成一颗小小的豌豆，轻轻滚一滚：“Pea! /ˈpi/ 豌豆！”',
          '视频：pea 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/pea',
          '小男孩顺着小印子往前走，叶子下面躺着一根长长的菜。',
        ],
        bullets: [
          '发音避坑：pea /ˈpi/ 只有一个音节，/i/ 拉长一点，不要读成“皮啊”两个音节。',
          '延展 1 句日常英语：吃豌豆时可以对孩子说：“I like peas.”（我喜欢豌豆。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：长长的西葫芦 —— zucchini /zuˈkini/ 西葫芦',
        paragraphs: [
          '那是一根西葫芦，长长的、绿绿的，躺在大叶子下面睡大觉。奶奶说：“西葫芦怕晒，要躲在叶子下面哦。”',
          '宝贝快看，西葫芦是长长的还是圆圆的？它躲在哪里？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——Z! Z! Zucchini! /zuˈkini/ 西葫芦！”',
          '来，把双臂伸直当长长的西葫芦，轻轻摇一摇：“Zucchini! /zuˈkini/ 西葫芦！”',
          '视频：zucchini 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/zucchini',
          '小印子一路通向菜园最里面的瓜架，瓜架下慢慢露出一个熟悉的影子。',
        ],
        bullets: [
          '发音避坑：zucchini /zuˈkini/ 重音在中间的 /ki/，开头的 /zu/ 轻轻带过，不要把每个音节都读得一样重。',
          '延展 1 句日常英语：看西葫芦时可以对孩子说：“The zucchini is long.”（西葫芦长长的。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：瓜架下的葫芦 —— gourd /ˈɡɔrd/ 葫芦',
        paragraphs: [
          '找到了！瓜架下放着小水壶，旁边挂着一个圆圆的葫芦，绿绿的，像一个小小的小灯笼。奶奶正坐在瓜架下休息——原来太阳太晒，她怕小水壶里的水晒热，提前把小水壶搬到瓜架下，搬水壶时鞋底的泥在地上留下一串小印子，路上还掉了一颗豌豆。菜园的案子，破啦！',
          '奶奶笑着说：“菜怕晒，水也怕晒，要住在瓜架下；等你们来了，我再拿出来。”小男孩站在瓜架下，看着满园的菜，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Gourd! /ˈɡɔrd/ 葫芦！”',
          '快把双手捧成一个小水壶，再把今晚查到的线索一个一个数出来，大声说：Gourd! /ˈɡɔrd/ 葫芦！',
          '视频：gourd 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/gourd',
        ],
        bullets: [
          '发音避坑：gourd /ˈɡɔrd/ 中间的 /ɔr/ 嘴巴张圆，结尾的 /d/ 轻轻收住，不要读成“高尔德”几个音节。',
          '延展 1 句日常英语：看葫芦时可以对孩子说：“The gourd is round.”（葫芦圆圆的。）',
        ],
      },
      {
        heading: '大结局：菜园大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在菜地边，开始复盘今晚的案子：菜地边长着卷卷的（停顿，等娃喊：Kale!），土里藏着红红的（停顿，等娃喊：Beet!），高高的菜枝上垂着尖尖的（停顿，等娃喊：Okra!），泥土边滚着小小的（停顿，等娃喊：Pea!），大叶子下面躺着长长的（停顿，等娃喊：Zucchini!），最后在瓜架下看见了圆圆的（停顿，等娃喊：Gourd!）。',
          '原来没有人拿走小水壶，是奶奶怕水晒热，把它搬到瓜架下啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃饭或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '羽衣甘蓝 kale，甜菜 beet；秋葵 okra，豌豆 pea；西葫芦 zucchini，葫芦 gourd！',
        ],
        bullets: [
          '第 1 关：kale /keɪl/ 羽衣甘蓝——菜地边卷卷的叶子。',
          '第 2 关：beet /ˈbit/ 甜菜——土里红红的甜菜。',
          '第 3 关：okra /ˈoʊkrə/ 秋葵——高枝上尖尖的秋葵。',
          '第 4 关：pea /ˈpi/ 豌豆——泥土边小小的豌豆。',
          '第 5 关：zucchini /zuˈkini/ 西葫芦——大叶子下长长的西葫芦。',
          '第 6 关：gourd /ˈɡɔrd/ 葫芦——瓜架下圆圆的葫芦。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去海边小镇的码头！码头边少了一样东西，木板上还留着一串小小的印子，是谁在码头边走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢卷卷的羽衣甘蓝，还是最喜欢小小的豌豆？下期最想听什么主题（码头 / 菜园），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 okra 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小印子一路往菜地里面去了，可是小水壶到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。kale、beet、okra、pea、zucchini、gourd 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/dock-boat-mystery', label: '码头边，木板上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/orchard-basket-mystery', label: '果园里，果树下少了一样东西，泥地上的小印子是谁的？' },
      { path: '/stories/aquarium-bucket-mystery', label: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？' },
      { path: '/stories/morning-market-footprints-mystery', label: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？' },
      { path: '/stories/farm-barn-mystery', label: '农场过夜，谷仓门半夜自己开了？' },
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

export async function generateMetadata({ params }: VegetableGardenMysteryPageProps): Promise<Metadata> {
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

export default async function VegetableGardenMysteryPage({ params }: VegetableGardenMysteryPageProps) {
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
