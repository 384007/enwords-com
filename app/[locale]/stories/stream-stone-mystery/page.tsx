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

type StreamStoneMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/stream-stone-mystery'
const DATE_PUBLISHED = '2026-12-16'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：小溪边，石头上少了一样东西，小小的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小溪边大石头上的小水桶不见了，石头上留着一串小小的湿印子！家长照着念 12–15 分钟，孩子一边破案一边记住 wren、iris、toad、eft、elver、eddy 6 个英文词。',
    },
    breadcrumbName: '小溪边，石头上少了一样东西，小小的湿印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：小溪边，石头上少了一样东西，小小的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：wren、iris、toad、eft、elver、eddy。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '小溪边大石头上的小水桶不见了，石头上还留着一串小小的湿印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：wren（鹪鹩）、iris（鸢尾花）、toad（蟾蜍）、eft（蝾螈）、elver（幼鳗）、eddy（漩涡）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天出门或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小水桶不见了',
        paragraphs: [
          '傍晚的风轻轻吹，小男孩牵着妈妈的手来到小溪边。刚才他把小水桶放在溪边的大石头上，去草地上捡一片好看的叶子，回来一看，小水桶不见了！大石头上还留着一串小小的湿印子，一路弯向水边。',
          '是谁把小水桶带走了？那串小湿印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着湿印子，把今晚的线索一个一个查清楚吗？记住哦，溪边要牵好大人的手，只站在岸上看，不自己跑到水里去。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：灌木里唱歌的小鹪鹩 —— wren /ˈrɛn/ 鹪鹩',
        paragraphs: [
          '小男孩先站在岸边听。灌木丛里传来清脆的歌声，一只小小的鹪鹩跳来跳去，尾巴翘得高高的，好像在喊：“快看呀，我在这里！”',
          '宝贝快听，鹪鹩的个头大还是小？它的尾巴是什么样子的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——W! W! Wren! /ˈrɛn/ 鹪鹩！”',
          '来，把小手当小尾巴，翘得高高的，轻轻跳一跳：“Wren! /ˈrɛn/ 鹪鹩！”',
          '视频：wren 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/wren',
          '湿印子拐弯的地方，开着一丛紫色的花。',
        ],
        bullets: [
          '发音避坑：wren /ˈrɛn/ 只有一个音节，开头的 w 不发音，直接从 /r/ 读起，不要读出 w 的声音。',
          '延展 1 句日常英语：听见小鸟唱歌可以对孩子说：“The wren sings in the bush.”（鹪鹩在灌木丛里唱歌。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：溪边紫色的鸢尾花 —— iris /ˈaɪrəs/ 鸢尾花',
        paragraphs: [
          '那是一丛鸢尾花，紫色的花瓣像小蝴蝶的翅膀，在溪边轻轻摇。妈妈笑着说：“鸢尾花喜欢长在水边，叶子长长扁扁的，像一把把小剑。”',
          '宝贝快猜，鸢尾花是什么颜色的？它的叶子是什么形状的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——I! I! Iris! /ˈaɪrəs/ 鸢尾花！”',
          '来，把双手当花瓣，慢慢打开：“Iris! /ˈaɪrəs/ 鸢尾花！”',
          '视频：iris 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/iris',
          '花丛后面的湿泥上，湿印子一个一个排得整整齐齐。',
        ],
        bullets: [
          '发音避坑：iris /ˈaɪrəs/ 重音在第一个音节，开头读 /aɪ/，结尾轻轻带过，不要把两个音节读得一样重。',
          '延展 1 句日常英语：看见鸢尾花可以对孩子说：“The iris is purple.”（鸢尾花是紫色的。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：一跳一跳的蟾蜍 —— toad /ˈtoʊd/ 蟾蜍',
        paragraphs: [
          '原来是一只蟾蜍，圆圆的身体，皮肤上有点点小疙瘩，正一跳一跳地往草丛里去，每跳一下，湿泥上就留下一个小印子。妈妈说：“看，湿印子就是它一跳一跳留下来的。”',
          '宝贝快想想，蟾蜍是怎么走路的？湿印子为什么一个一个排着？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“湿印子查清楚啦，可是小水桶到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——T! T! Toad! /ˈtoʊd/ 蟾蜍！”',
          '来，蹲下来，轻轻一跳，再轻轻一跳：“Toad! /ˈtoʊd/ 蟾蜍！”',
          '视频：toad 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/toad',
          '就在这时，小男孩低头仔细看水边——浅水里有个小小的影子慢慢爬过。',
        ],
        bullets: [
          '发音避坑：toad /ˈtoʊd/ 只有一个音节，中间的音要圆圆地读，不要读成“托德”两个音节。',
          '延展 1 句日常英语：看蟾蜍时可以对孩子说：“The toad hops away.”（蟾蜍跳走了。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：浅水边慢慢爬的蝾螈 —— eft /ɛft/ 蝾螈',
        paragraphs: [
          '那是一只小蝾螈，长长的尾巴，四条小短腿，在浅水边的湿石头上慢慢爬。妈妈小声说：“蝾螈喜欢潮湿的地方，我们轻轻地看，不伸手抓它。”',
          '宝贝快看，蝾螈的尾巴长还是短？它爬得快还是慢？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Eft! /ɛft/ 蝾螈！”',
          '来，把小手当小尾巴，慢慢摇一摇：“Eft! /ɛft/ 蝾螈！”',
          '视频：eft 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/eft',
          '小男孩顺着水边往前看，水里还有一条细细的小影子游过。',
        ],
        bullets: [
          '发音避坑：eft /ɛft/ 只有一个音节，结尾的 /ft/ 要连在一起轻轻送气，不要在中间加元音。',
          '延展 1 句日常英语：看蝾螈时可以对孩子说：“The eft crawls slowly.”（蝾螈慢慢地爬。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：细细长长的幼鳗 —— elver /ˈelvər/ 幼鳗',
        paragraphs: [
          '那是一条幼鳗，身体细细长长的，像一根小绳子，在浅水里扭来扭去地游。妈妈说：“幼鳗是小小的鳗鱼，长大以后会游得很远很远。”',
          '宝贝快看，幼鳗的身体是什么样子的？它游泳的时候身体怎么动？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Elver! /ˈelvər/ 幼鳗！”',
          '来，把手臂当小幼鳗，扭来扭去地游：“Elver! /ˈelvər/ 幼鳗！”',
          '视频：elver 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/elver',
          '幼鳗游过的地方，水面慢慢转起一个小圈圈。',
        ],
        bullets: [
          '发音避坑：elver /ˈelvər/ 重音在第一个音节，结尾轻轻带过，不要把两个音节读得一样重。',
          '延展 1 句日常英语：看幼鳗时可以对孩子说：“The elver swims in the stream.”（幼鳗在小溪里游泳。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：大石头后面的小漩涡 —— eddy /ˈɛdi/ 漩涡',
        paragraphs: [
          '找到了！大石头后面的水转成一个小小的漩涡，小水桶正漂在漩涡里，慢慢地转圈圈——原来小水桶从石头上滑下来，落进浅水里，被小漩涡带着转，湿印子是蟾蜍一跳一跳留下来的。溪边的案子，破啦！',
          '妈妈牵着小男孩的手，站在岸边用长树枝轻轻把小水桶勾回来。小男孩抱着湿漉漉的小水桶，笑得眼睛弯弯的：“下次我把水桶放得稳稳的。”',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Eddy! /ˈɛdi/ 漩涡！”',
          '快用手指在空中画一个小圈圈，越转越慢，再把今晚查到的线索一个一个数出来，大声说：Eddy! /ˈɛdi/ 漩涡！',
          '视频：eddy 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/eddy',
        ],
        bullets: [
          '发音避坑：eddy /ˈɛdi/ 重音在第一个音节，结尾的 y 读 /i/，不要读成“艾迪”两个一样重的音节。',
          '延展 1 句日常英语：看漩涡时可以对孩子说：“The bucket spins in the eddy.”（小水桶在漩涡里转圈。）',
        ],
      },
      {
        heading: '大结局：小溪边大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在溪边，开始复盘今晚的案子：灌木里唱歌的小鸟是（停顿，等娃喊：Wren!），溪边紫色的花是（停顿，等娃喊：Iris!），一跳一跳留下湿印子的是（停顿，等娃喊：Toad!），浅水边慢慢爬的是（停顿，等娃喊：Eft!），细细长长游来游去的是（停顿，等娃喊：Elver!），最后小水桶转圈圈的地方是（停顿，等娃喊：Eddy!）。',
          '原来没有人拿走小水桶，是它滑进浅水，被小漩涡带着转圈圈啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天出门或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '鹪鹩 wren，鸢尾花 iris；蟾蜍 toad，蝾螈 eft；幼鳗 elver，漩涡 eddy！',
        ],
        bullets: [
          '第 1 关：wren /ˈrɛn/ 鹪鹩——灌木里唱歌的小鹪鹩。',
          '第 2 关：iris /ˈaɪrəs/ 鸢尾花——溪边紫色的鸢尾花。',
          '第 3 关：toad /ˈtoʊd/ 蟾蜍——一跳一跳的蟾蜍。',
          '第 4 关：eft /ɛft/ 蝾螈——浅水边慢慢爬的蝾螈。',
          '第 5 关：elver /ˈelvər/ 幼鳗——细细长长的幼鳗。',
          '第 6 关：eddy /ˈɛdi/ 漩涡——大石头后面的小漩涡。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去雨后的草地！草地上少了一样东西，叶子上还留着一串小小的亮印子，是谁在草地上走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢灌木里唱歌的小鹪鹩，还是最喜欢一跳一跳的蟾蜍？下期最想听什么主题（雨后草地 / 小溪边），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 toad 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“湿印子查清楚啦，可是小水桶到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。wren、iris、toad、eft、elver、eddy 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/rain-meadow-mystery', label: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？' },
      { path: '/stories/lake-sunrise-mystery', label: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？' },
      { path: '/stories/mountain-cabin-mystery', label: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？' },
      { path: '/stories/dock-boat-mystery', label: '码头边，木板上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/vegetable-garden-mystery', label: '菜园里，菜地边少了一样东西，泥土上的小印子是谁的？' },
      { path: '/stories/orchard-basket-mystery', label: '果园里，果树下少了一样东西，泥地上的小印子是谁的？' },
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

export async function generateMetadata({ params }: StreamStoneMysteryPageProps): Promise<Metadata> {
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

export default async function StreamStoneMysteryPage({ params }: StreamStoneMysteryPageProps) {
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
