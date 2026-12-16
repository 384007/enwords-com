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

type RainMeadowMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/rain-meadow-mystery'
const DATE_PUBLISHED = '2026-12-16'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：雨后草地上的小红伞不见了，草叶上留着一串小小的亮印子！家长照着念 12–15 分钟，孩子一边破案一边记住 violet、jasmine、worm、gnat、rain、vine 6 个英文词。',
    },
    breadcrumbName: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：violet、jasmine、worm、gnat、rain、vine。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '雨后草地上的小红伞不见了，草叶上还留着一串小小的亮印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：violet（紫罗兰）、jasmine（茉莉花）、worm（蚯蚓）、gnat（小飞虫）、rain（雨）、vine（藤蔓）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天出门或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小红伞不见了',
        paragraphs: [
          '雨刚停，草地亮晶晶的。小男孩把小红伞收好，靠在草地边的矮栅栏旁，去看草叶上的小水珠。回来一看，小红伞不见了！草叶上还留着一串小小的亮印子，一路弯向栅栏那头。',
          '是谁把小红伞带走了？那串小亮印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着亮印子，把今晚的线索一个一个查清楚吗？记住哦，雨后的草地滑滑的，要慢慢走、牵好大人的手。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：草叶边紫色的小花 —— violet /ˈvaɪələt/ 紫罗兰',
        paragraphs: [
          '小男孩先蹲下来看亮印子旁边。草叶边开着一丛小小的紫罗兰，紫色的花瓣上挂着水珠，亮晶晶的，像一颗颗小宝石。妈妈笑着说：“雨后的紫罗兰，颜色最鲜亮啦。”',
          '宝贝快看，紫罗兰是什么颜色的？它的花瓣上挂着什么？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——V! V! Violet! /ˈvaɪələt/ 紫罗兰！”',
          '来，把双手当小花瓣，慢慢打开：“Violet! /ˈvaɪələt/ 紫罗兰！”',
          '视频：violet 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/violet',
          '亮印子拐弯的地方，飘来一阵甜甜的香味。',
        ],
        bullets: [
          '发音避坑：violet /ˈvaɪələt/ 重音在第一个音节，开头读 /vaɪ/，后面两个音节轻轻带过，不要读成“维奥莱特”四个一样重的音节。',
          '延展 1 句日常英语：看见紫罗兰可以对孩子说：“The violet is purple.”（紫罗兰是紫色的。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：栅栏边香香的白花 —— jasmine /ˈdʒæzmɪn/ 茉莉花',
        paragraphs: [
          '原来栅栏边开着一丛茉莉花，白白的小花一朵挨着一朵，雨后香气更浓了。妈妈说：“茉莉花小小的、白白的，香味却能飘得远远的。”',
          '宝贝快猜，茉莉花是什么颜色的？它的香味是浓还是淡？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——J! J! Jasmine! /ˈdʒæzmɪn/ 茉莉花！”',
          '来，闭上眼睛，假装闻一闻香香的花：“Jasmine! /ˈdʒæzmɪn/ 茉莉花！”',
          '视频：jasmine 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/jasmine',
          '茉莉花下面的湿泥土上，亮印子一弯一弯地往前伸。',
        ],
        bullets: [
          '发音避坑：jasmine /ˈdʒæzmɪn/ 重音在第一个音节，开头读 /dʒæ/，结尾轻轻收住，不要把两个音节读得一样重。',
          '延展 1 句日常英语：闻茉莉花时可以对孩子说：“The jasmine smells sweet.”（茉莉花闻起来香香的。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：湿泥土里慢慢爬的蚯蚓 —— worm /wɜːrm/ 蚯蚓',
        paragraphs: [
          '原来是一条蚯蚓，身体长长的、软软的，正一伸一缩地在湿泥土上慢慢爬，爬过的地方留下一道亮亮的印子。妈妈说：“下雨以后，蚯蚓喜欢出来透透气，亮印子就是它爬过留下的。”',
          '宝贝快想想，蚯蚓是怎么爬的？亮印子为什么一弯一弯的？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“亮印子查清楚啦，可是小红伞到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——W! W! Worm! /wɜːrm/ 蚯蚓！”',
          '来，把手指当小蚯蚓，一伸一缩地慢慢爬：“Worm! /wɜːrm/ 蚯蚓！”',
          '视频：worm 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/worm',
          '就在这时，草尖上方飞起一小群小小的影子，嗡嗡地转着圈。',
        ],
        bullets: [
          '发音避坑：worm /wɜːrm/ 只有一个音节，中间的音要卷起舌头慢慢读，不要读成“沃姆”两个音节。',
          '延展 1 句日常英语：看蚯蚓时可以对孩子说：“The worm crawls in the wet soil.”（蚯蚓在湿泥土里爬。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：草尖上转圈的小飞虫 —— gnat /næt/ 小飞虫',
        paragraphs: [
          '那是一群小飞虫，个头小小的，在草尖上方一圈一圈地飞，嗡嗡的声音细细的。妈妈小声说：“小飞虫喜欢雨后潮湿的草地，我们轻轻地看，不伸手去拍它。”',
          '宝贝快看，小飞虫的个头大还是小？它们飞的时候在做什么？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Gnat! /næt/ 小飞虫！”',
          '来，用手指在空中画一个小圈圈，轻轻地转：“Gnat! /næt/ 小飞虫！”',
          '视频：gnat 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/gnat',
          '小男孩抬头一看，天边又飘来一片薄薄的云。',
        ],
        bullets: [
          '发音避坑：gnat /næt/ 只有一个音节，开头的 g 不发音，直接从 /n/ 读起，不要读出 g 的声音。',
          '延展 1 句日常英语：看小飞虫时可以对孩子说：“The gnat flies over the grass.”（小飞虫在草地上方飞。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：又轻轻落下来的小雨 —— rain /reɪn/ 雨',
        paragraphs: [
          '滴答、滴答，小雨又轻轻落下来啦，打在草叶上，亮印子变得更清楚了，一路指向栅栏那头。妈妈牵着小男孩的手，站在大树下避雨，笑着说：“雨一落，线索全都亮起来啦。”',
          '宝贝快听，小雨落在草叶上是什么声音？亮印子指向哪里？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——R! R! Rain! /reɪn/ 雨！”',
          '来，把手指当小雨点，从上往下轻轻落：“Rain! /reɪn/ 雨！”',
          '视频：rain 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/rain',
          '雨停了，小男孩顺着亮印子走到栅栏那头，抬头一看——',
        ],
        bullets: [
          '发音避坑：rain /reɪn/ 只有一个音节，中间的音要拉长一点点，不要读成“瑞恩”两个音节。',
          '延展 1 句日常英语：下雨时可以对孩子说：“The rain falls on the grass.”（雨落在草地上。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：栅栏上缠着伞柄的藤蔓 —— vine /vaɪn/ 藤蔓',
        paragraphs: [
          '找到了！小红伞挂在栅栏上，一根绿绿的藤蔓正缠着伞柄——原来刚才一阵风把小红伞吹倒，滚到栅栏边，藤蔓勾住了伞柄，亮印子是蚯蚓在湿泥土上爬过留下的。雨后草地的案子，破啦！',
          '妈妈轻轻解开藤蔓，把小红伞递给小男孩。小男孩抱着湿漉漉的小红伞，笑得眼睛弯弯的：“下次我把伞放得稳稳的。”回家以后，还记得先洗洗小手哦。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——V! V! Vine! /vaɪn/ 藤蔓！”',
          '快用手臂当藤蔓，慢慢地缠一个圈，再把今晚查到的线索一个一个数出来，大声说：Vine! /vaɪn/ 藤蔓！',
          '视频：vine 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/vine',
        ],
        bullets: [
          '发音避坑：vine /vaɪn/ 只有一个音节，中间的音要拉长一点点，不要读成“外恩”两个音节。',
          '延展 1 句日常英语：看藤蔓时可以对孩子说：“The vine climbs on the fence.”（藤蔓爬在栅栏上。）',
        ],
      },
      {
        heading: '大结局：雨后草地大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在草地上，开始复盘今晚的案子：草叶边紫色的小花是（停顿，等娃喊：Violet!），栅栏边香香的白花是（停顿，等娃喊：Jasmine!），湿泥土里慢慢爬的是（停顿，等娃喊：Worm!），草尖上转圈的是（停顿，等娃喊：Gnat!），又轻轻落下来的是（停顿，等娃喊：Rain!），最后缠着伞柄的是（停顿，等娃喊：Vine!）。',
          '原来没有人拿走小红伞，是风把它吹到栅栏边，藤蔓勾住了伞柄啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天出门或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '紫罗兰 violet，茉莉花 jasmine；蚯蚓 worm，小飞虫 gnat；雨 rain，藤蔓 vine！',
        ],
        bullets: [
          '第 1 关：violet /ˈvaɪələt/ 紫罗兰——草叶边紫色的小花。',
          '第 2 关：jasmine /ˈdʒæzmɪn/ 茉莉花——栅栏边香香的白花。',
          '第 3 关：worm /wɜːrm/ 蚯蚓——湿泥土里慢慢爬的蚯蚓。',
          '第 4 关：gnat /næt/ 小飞虫——草尖上转圈的小飞虫。',
          '第 5 关：rain /reɪn/ 雨——又轻轻落下来的小雨。',
          '第 6 关：vine /vaɪn/ 藤蔓——栅栏上缠着伞柄的藤蔓。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去夜晚的阳台！花盆边少了一样东西，窗台上还留着一串小小的印子，是谁在阳台上走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢香香的茉莉花，还是最喜欢慢慢爬的蚯蚓？下期最想听什么主题（夜晚阳台 / 雨后草地），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 worm 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“亮印子查清楚啦，可是小红伞到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。violet、jasmine、worm、gnat、rain、vine 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/night-balcony-mystery', label: '夜晚的阳台上，花盆边少了一样东西，小小的圆印子是谁的？' },
      { path: '/stories/stream-stone-mystery', label: '小溪边，石头上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/lake-sunrise-mystery', label: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？' },
      { path: '/stories/mountain-cabin-mystery', label: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？' },
      { path: '/stories/dock-boat-mystery', label: '码头边，木板上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/vegetable-garden-mystery', label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？' },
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

export async function generateMetadata({ params }: RainMeadowMysteryPageProps): Promise<Metadata> {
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

export default async function RainMeadowMysteryPage({ params }: RainMeadowMysteryPageProps) {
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
