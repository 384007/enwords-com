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

type DockBoatMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/dock-boat-mystery'
const DATE_PUBLISHED = '2026-12-15'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：码头边，木板上少了一样东西，小小的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：码头边的小红旗不见了，木板上留着一串小小的湿印子！家长照着念 12–15 分钟，孩子一边破案一边记住 ferry、raft、sailboat、tug、xebec、yacht 6 个英文词。',
    },
    breadcrumbName: '码头边，木板上少了一样东西，小小的湿印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：码头边，木板上少了一样东西，小小的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：ferry、raft、sailboat、tug、xebec、yacht。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '海边小镇的码头边停着好多船，木板上挂着的小红旗不见了，地上还留着一串小小的湿印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：ferry（渡船）、raft（木筏）、sailboat（帆船）、tug（拖船）、xebec（三桅帆船）、yacht（游艇）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天出门或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小红旗不见了',
        paragraphs: [
          '哗啦——哗啦——把小毯子裹紧，耳朵竖起来！小男孩牵着妈妈的手来到海边小镇的码头，爷爷说，码头木板边挂着一面小红旗，风一吹就哗啦哗啦响。可是走近一看，小红旗不见了！木板上还留着一串小小的湿印子，一路弯向停船的地方。',
          '是谁把小红旗带走了？那串湿印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着湿印子，把今晚的线索一个一个查清楚吗？记住哦，码头边要牵好大人的手，站在栏杆里面看船，不跑到水边去。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：慢慢靠岸的渡船 —— ferry /ˈfɛri/ 渡船',
        paragraphs: [
          '小男孩先站在栏杆里面看。一艘渡船慢慢靠岸，船上载着汽车和人，船头还挂着一面小小的旗。木板上的湿印子在渡船边停了一下，又拐了个弯。',
          '宝贝快看，渡船上载着什么？渡船开得快还是慢？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Ferry! /ˈfɛri/ 渡船！”',
          '来，把双手平平地伸开当一艘大船，慢慢晃一晃：“Ferry! /ˈfɛri/ 渡船！”',
          '视频：ferry 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/ferry',
          '湿印子拐弯的地方，水面上漂着一排圆圆的木头。',
        ],
        bullets: [
          '发音避坑：ferry /ˈfɛri/ 重音在第一个音节，结尾的 /ri/ 轻轻带过，不要读成“费瑞”两个重音节。',
          '延展 1 句日常英语：指着渡船可以对孩子说：“The ferry is slow.”（渡船开得慢。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：漂在水上的木筏 —— raft /ˈræft/ 木筏',
        paragraphs: [
          '原来水面上漂着一个木筏，几根圆木头绑在一起，轻轻晃来晃去。爷爷笑着说：“木筏是给大人干活用的，小朋友不能上去哦。”',
          '宝贝快猜，木筏是用什么做的？木筏上有帆吗？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——R! R! Raft! /ˈræft/ 木筏！”',
          '来，把双臂并排当一排圆木头，轻轻上下晃一晃：“Raft! /ˈræft/ 木筏！”',
          '视频：raft 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/raft',
          '湿印子继续往前走，来到一艘挂着白帆的船边。',
        ],
        bullets: [
          '发音避坑：raft /ˈræft/ 中间的 /æ/ 嘴巴张大，结尾的 /ft/ 轻轻收住，不要读成“拉夫特”几个音节。',
          '延展 1 句日常英语：看木筏时可以对孩子说：“The raft floats.”（木筏漂在水上。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：挂着白帆的帆船 —— sailboat /ˈseɪl.boʊt/ 帆船',
        paragraphs: [
          '那是一艘帆船，白白的帆高高挂着，风一吹，帆就鼓得圆圆的。爷爷说：“帆船靠风走路，风停了它就慢慢停下来。”',
          '宝贝快想想，帆船靠什么走路？帆是什么颜色？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“湿印子一路往码头里面去了，可是小红旗到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Sailboat! /ˈseɪl.boʊt/ 帆船！”',
          '来，把一只手高高举起来当白帆，轻轻左右摇一摇：“Sailboat! /ˈseɪl.boʊt/ 帆船！”',
          '视频：sailboat 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/sailboat',
          '就在这时，小男孩低头仔细看木板上的湿印子——印子小小的，边上还滴着几滴水。',
        ],
        bullets: [
          '发音避坑：sailboat /ˈseɪl.boʊt/ 是 sail 加 boat 两个部分，重音在前面的 sail，不要把两个部分读得一样重。',
          '延展 1 句日常英语：指着帆船可以对孩子说：“The sailboat rides the wind.”（帆船乘着风走。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：力气大大的拖船 —— tug /ˈtʌɡ/ 拖船',
        paragraphs: [
          '码头边停着一艘拖船，个子不大，力气却大大的，专门帮大船慢慢靠岸。爷爷说：“大船转弯不方便，就请拖船来帮忙拉一把。”',
          '宝贝快看，拖船个子大还是小？拖船是做什么的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——T! T! Tug! /ˈtʌɡ/ 拖船！”',
          '来，握紧小拳头做一个用力拉绳子的动作：“Tug! /ˈtʌɡ/ 拖船！”',
          '视频：tug 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/tug',
          '小男孩顺着湿印子往前走，看见一艘挂着三面帆的大船。',
        ],
        bullets: [
          '发音避坑：tug /ˈtʌɡ/ 只有一个音节，结尾的 /ɡ/ 轻轻收住，不要读成“塔格”两个音节。',
          '延展 1 句日常英语：看拖船时可以对孩子说：“The tug is strong.”（拖船力气大。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：三面帆的三桅帆船 —— xebec /ˈzɛbək/ 三桅帆船',
        paragraphs: [
          '那是一艘三桅帆船，三根高高的桅杆上挂着三面帆，像三只张开翅膀的大鸟。爷爷说：“这是很久以前的船，现在很少见啦，今天正好停在码头边。”',
          '宝贝快数一数，这艘船有几面帆？它和刚才的帆船，哪个帆更多？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——X! X! Xebec! /ˈzɛbək/ 三桅帆船！”',
          '来，伸出三根手指当三根桅杆，高高举起来：“Xebec! /ˈzɛbək/ 三桅帆船！”',
          '视频：xebec 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/xebec',
          '湿印子一路通向码头最里面，停着一艘白白的船，船边慢慢露出一个熟悉的影子。',
        ],
        bullets: [
          '发音避坑：xebec /ˈzɛbək/ 开头的 x 读 /z/ 的音，重音在第一个音节，不要读成“埃克斯贝克”。',
          '延展 1 句日常英语：看三桅帆船时可以对孩子说：“The xebec has three sails.”（三桅帆船有三面帆。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：白白的游艇 —— yacht /ˈjɑt/ 游艇',
        paragraphs: [
          '找到了！码头最里面停着一艘白白的游艇，爷爷正站在游艇边，手里拿着小红旗，脚边放着一盆水——原来小红旗被海风吹得沾了盐和灰，爷爷提前把它取下来洗干净，洗旗时鞋底沾了水，在木板上留下一串小小的湿印子。码头的案子，破啦！',
          '爷爷笑着把洗干净的小红旗挂回去：“旗子洗干净了，明天风一吹，又哗啦哗啦响啦。”小男孩牵着妈妈的手站在栏杆里面，看着满码头的船，笑得眼睛弯弯的。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——Y! Y! Yacht! /ˈjɑt/ 游艇！”',
          '快把双手做成一面小红旗摇一摇，再把今晚查到的线索一个一个数出来，大声说：Yacht! /ˈjɑt/ 游艇！',
          '视频：yacht 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/yacht',
        ],
        bullets: [
          '发音避坑：yacht /ˈjɑt/ 只有一个音节，开头读 /j/ 像“呀”的起音，结尾的 /t/ 轻轻收住，不要按字母一个一个读。',
          '延展 1 句日常英语：看游艇时可以对孩子说：“The yacht is white.”（游艇是白色的。）',
        ],
      },
      {
        heading: '大结局：码头大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在码头边，开始复盘今晚的案子：慢慢靠岸的是（停顿，等娃喊：Ferry!），漂在水上的是（停顿，等娃喊：Raft!），挂着白帆的是（停顿，等娃喊：Sailboat!），力气大大的是（停顿，等娃喊：Tug!），三面帆的是（停顿，等娃喊：Xebec!），最后在码头最里面看见了白白的（停顿，等娃喊：Yacht!）。',
          '原来没有人拿走小红旗，是爷爷把它取下来洗干净啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天出门或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '渡船 ferry，木筏 raft；帆船 sailboat，拖船 tug；三桅帆船 xebec，游艇 yacht！',
        ],
        bullets: [
          '第 1 关：ferry /ˈfɛri/ 渡船——慢慢靠岸的渡船。',
          '第 2 关：raft /ˈræft/ 木筏——漂在水上的木筏。',
          '第 3 关：sailboat /ˈseɪl.boʊt/ 帆船——挂着白帆的帆船。',
          '第 4 关：tug /ˈtʌɡ/ 拖船——力气大大的拖船。',
          '第 5 关：xebec /ˈzɛbək/ 三桅帆船——三面帆的大船。',
          '第 6 关：yacht /ˈjɑt/ 游艇——码头最里面白白的游艇。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去山脚下的小木屋！木屋边少了一样东西，台阶上还留着一串小小的印子，是谁在木屋边走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢挂着白帆的帆船，还是最喜欢力气大大的拖船？下期最想听什么主题（小木屋 / 码头），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 sailboat 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“湿印子一路往码头里面去了，可是小红旗到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。ferry、raft、sailboat、tug、xebec、yacht 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/mountain-cabin-mystery', label: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？' },
      { path: '/stories/vegetable-garden-mystery', label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？' },
      { path: '/stories/orchard-basket-mystery', label: '果园里，果树下少了一样东西，泥地上的小印子是谁的？' },
      { path: '/stories/aquarium-bucket-mystery', label: '海洋馆里，大鱼缸边少了一样东西，玻璃上的小印子是谁的？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的一串脚印是谁的？' },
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

export async function generateMetadata({ params }: DockBoatMysteryPageProps): Promise<Metadata> {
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

export default async function DockBoatMysteryPage({ params }: DockBoatMysteryPageProps) {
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
