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

type FarmBarnMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/farm-barn-mystery'
const DATE_PUBLISHED = '2026-12-13'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：农场过夜，谷仓门半夜自己开了？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小男孩在农场过夜，半夜谷仓的门自己开了一条缝，里面传来轻轻的咯咯声！家长照着念 12–15 分钟，孩子一边破案一边记住 hay、hen、egg、cow、mud、dog 6 个英文词。',
    },
    breadcrumbName: '农场过夜，谷仓门半夜自己开了？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：农场过夜，谷仓门半夜自己开了？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：hay、hen、egg、cow、mud、dog。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '农场的夜晚一点也不安静：风吹草动、鸡咯咯叫、牛低低地哞。今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：小男孩在农场过夜，半夜谷仓的门自己开了一条缝，里面传来轻轻的“咯咯”声——是谁半夜不睡觉？每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：hay（干草）、hen（母鸡）、egg（蛋）、cow（奶牛）、mud（泥）、dog（狗）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：谷仓门自己开了一条缝',
        paragraphs: [
          '嘘——把小毯子裹紧，耳朵竖起来！今天晚上，小男孩在农场的小木屋里过夜。月亮挂在天上，农场里安安静静，只有风吹过草地，沙沙，沙沙。忽然——吱呀……谷仓的门，自己开了一条缝！紧接着，里面传来轻轻的“咯咯、咯咯”声。',
          '小男孩一下子坐直了：谷仓的门明明关得好好的，是谁半夜不睡觉，偷偷把门推开了？宝贝，你愿意当他的小助手，举着小手电，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：谷仓角落软软的床 —— hay /ˈheɪ/ 干草',
        paragraphs: [
          '小男孩踮着脚走进谷仓，手电光扫过角落：那里堆着一大堆干草，软软的、香香的，像一张大大的床。白天他还躺在上面打过滚，干草扎得脖子痒痒的。',
          '可是现在，干草堆中间凹下去一个圆圆的窝，好像刚刚有谁在里面睡过，还暖暖的！宝贝快看，干草是什么颜色的？摸起来是软软的，还是硬硬的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——H! H! Hay! /ˈheɪ/ 干草！”',
          '来，把双手摊开假装抱着一大捆干草，再轻轻放下来拍一拍：“Hay! /ˈheɪ/ 干草！”',
          '干草窝里睡过的是谁呢？就在这时——咯咯、咯咯！声音又响了，就在干草堆后面！小男孩探头一看……',
          '视频：hay 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/hay',
        ],
        bullets: [
          '发音避坑：hay /ˈheɪ/ 开头的 /h/ 轻轻呼气，中间的 /eɪ/ 像“诶”慢慢滑开，不要读成“黑”。',
          '延展 1 句日常英语：看农场绘本或图片时，可以指着说：“The horse eats hay.”（马儿吃干草。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：半夜咯咯叫的小家伙 —— hen /ˈhɛn/ 母鸡',
        paragraphs: [
          '干草堆后面，一只棕色的母鸡正蹲在窝里，圆圆的眼睛半睁半闭，嘴里轻轻咯咯叫。它把羽毛抖了抖，好像在说：“别吵，我在忙一件大事呢！”',
          '原来咯咯声是母鸡发出来的。可是，母鸡半夜不睡觉，蹲在干草窝里忙什么大事呢？宝贝快想想，母鸡平时会下什么？它蹲着的时候，是在休息，还是在等什么？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——H! H! Hen! /ˈhɛn/ 母鸡！”',
          '来，把双手弯在身体两边当小翅膀，轻轻扇两下，再学母鸡咯咯叫：“Hen! /ˈhɛn/ 母鸡！”',
          '小男孩屏住呼吸，盯着母鸡看。母鸡慢慢站起来，抖抖羽毛——窝里露出一个圆圆的、白白的东西！',
          '视频：hen 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/hen',
        ],
        bullets: [
          '发音避坑：hen /ˈhɛn/ 中间的 /ɛ/ 嘴巴半开、短促，像轻轻说“诶”但更短；结尾的 /n/ 舌尖顶住上齿收住，不要读成“痕”。',
          '延展 1 句日常英语：看到鸡的图片或玩具时，可以对孩子说：“The hen says cluck, cluck!”（母鸡咯咯叫！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：干草窝里圆圆的宝贝 —— egg /ˈɛɡ/ 蛋',
        paragraphs: [
          '是一个蛋！圆圆的、白白的，躺在软软的干草窝里，还带着母鸡身上的暖气。原来母鸡半夜忙的大事，就是下了一个蛋，难怪它咯咯叫个不停，像在报喜：“快看，我的宝贝来啦！”',
          '宝贝快说说，蛋是什么形状的？摸起来是滑滑的，还是毛毛的？我们平时吃的蛋，是从哪里来的？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“咯咯声找到了，可是谷仓门到底是谁推开的？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Egg! /ˈɛɡ/ 蛋！”',
          '来，把双手轻轻捧成一个小窝，假装小心翼翼地捧着一个蛋：“Egg! /ˈɛɡ/ 蛋！”',
          '视频：egg 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/egg',
          '可是小男孩还有个问题没解开：母鸡的翅膀那么小，推得开又大又重的谷仓门吗？就在这时，谷仓另一头传来一声低低的“哞——”',
        ],
        bullets: [
          '发音避坑：egg /ˈɛɡ/ 开头嘴巴半开短促地说 /ɛ/，结尾的 /ɡ/ 轻轻收住，不要读成“爱格”两个音节。',
          '延展 1 句日常英语：吃早餐看到鸡蛋时，可以笑着说：“I eat an egg.”（我吃一个鸡蛋。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：谷仓里最大的邻居 —— cow /ˈkaʊ/ 奶牛',
        paragraphs: [
          '手电光照过去：一头奶牛正站在谷仓另一头，慢慢嚼着干草，大大的眼睛看着小男孩，尾巴轻轻甩来甩去。它“哞——”地叫了一声，好像在打招呼：“晚上好呀，小侦探。”',
          '奶牛力气大，推开谷仓门轻而易举。可是小男孩仔细一看，奶牛的脚边干干净净，门边的地上也没有它的脚印。宝贝快想想，奶牛是什么颜色的？它最喜欢吃什么？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Cow! /ˈkaʊ/ 奶牛！”',
          '来，把两只手放在头顶当牛角，学奶牛低低地叫一声：“Moo! Cow! /ˈkaʊ/ 奶牛！”',
          '视频：cow 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/cow',
          '奶牛排除了。那谷仓门到底是谁推开的？小男孩把手电光照向门口的地面——那里有一串小小的脚印！',
        ],
        bullets: [
          '发音避坑：cow /ˈkaʊ/ 中间的 /aʊ/ 嘴型从大到小慢慢滑，像“奥”拉长一点，不要读成“靠”。',
          '延展 1 句日常英语：喝牛奶时，可以对孩子说：“Milk comes from a cow.”（牛奶来自奶牛。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：门口那串小小的脚印 —— mud /ˈmʌd/ 泥',
        paragraphs: [
          '傍晚下过一场小雨，谷仓门口的土变成了软软的泥。小男孩蹲下来看：泥里有一串小小的脚印，一个、两个、三个……从院子一直走进谷仓，停在干草窝旁边！每个脚印都有四个小圆点，像一朵小梅花。',
          '宝贝快猜猜，这么小的脚印，是奶牛的吗？是母鸡的吗？还是哪个小家伙的？踩在泥里的时候，是硬硬的，还是软软的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——M! M! Mud! /ˈmʌd/ 泥！”',
          '来，抬起一只脚，假装轻轻踩进软软的泥里，再慢慢拔出来：“Mud! /ˈmʌd/ 泥！”',
          '视频：mud 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/mud',
          '小男孩顺着脚印往回找，脚印在干草窝旁边转了个圈，又往门口走去。就在这时，门外传来轻轻的“呜——”一声，还有尾巴拍打地面的声音！',
        ],
        bullets: [
          '发音避坑：mud /ˈmʌd/ 中间的 /ʌ/ 嘴型放松、短促，像轻轻说“啊”但更短；结尾的 /d/ 轻轻收住，不要读成“马德”。',
          '延展 1 句日常英语：下雨天看到泥水时，可以提醒孩子：“Careful! Mud!”（小心！有泥！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：门口摇尾巴的守卫 —— dog /ˈdɔɡ/ 狗',
        paragraphs: [
          '小男孩推开门一看——是农场的小狗！它蹲在门口，尾巴摇得像小风扇，爪子上还沾着一点泥。原来，半夜推开谷仓门的，就是小狗！它听见母鸡咯咯叫，怕有什么危险，赶紧推开门进来守着干草窝和新下的蛋，确认没事了，才到门口坐着当守卫。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Dog! /ˈdɔɡ/ 狗！”',
          '快蹲下来假装自己是小狗，摇摇“尾巴”，再把今晚查到的线索一个一个数出来，大声说：Dog! /ˈdɔɡ/ 狗！',
          '视频：dog 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/dog',
        ],
        bullets: [
          '发音避坑：dog /ˈdɔɡ/ 中间的 /ɔ/ 嘴型圆圆的、拉长一点；结尾的 /ɡ/ 轻轻收住，不要读成“道格”。',
          '延展 1 句日常英语：看到小狗时，可以对孩子说：“The dog wags its tail.”（小狗摇尾巴。）',
        ],
      },
      {
        heading: '大结局：农场夜晚大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '天快亮了，小男孩回到小木屋，开始复盘今晚的案子：谷仓角落软软的床（停顿，等娃喊：Hay!），半夜咯咯叫的小家伙（停顿，等娃喊：Hen!），干草窝里圆圆的宝贝（停顿，等娃喊：Egg!），谷仓里最大的邻居（停顿，等娃喊：Cow!），门口那串小梅花脚印踩过的软软的（停顿，等娃喊：Mud!），还有门口摇尾巴的守卫（停顿，等娃喊：Dog!）。',
          '原来农场的夜晚根本没有什么吓人的东西——只有一只忙着下蛋的母鸡，和一只认真守夜的小狗。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '干草软软 hay，母鸡咯咯 hen；蛋儿圆圆 egg，奶牛哞哞 cow；泥巴软软 mud，小狗摇摇 dog！',
        ],
        bullets: [
          '第 1 关：hay /ˈheɪ/ 干草——谷仓角落软软香香的干草床。',
          '第 2 关：hen /ˈhɛn/ 母鸡——半夜在干草窝里咯咯叫的母鸡。',
          '第 3 关：egg /ˈɛɡ/ 蛋——干草窝里圆圆白白、还暖暖的蛋。',
          '第 4 关：cow /ˈkaʊ/ 奶牛——谷仓里慢慢嚼干草的最大邻居。',
          '第 5 关：mud /ˈmʌd/ 泥——门口留着小梅花脚印的软泥。',
          '第 6 关：dog /ˈdɔɡ/ 狗——推开谷仓门、在门口摇尾巴的守卫。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要坐火车去远方！半夜里，火车车厢的窗外飘过一串亮亮的小灯，是谁在跟着火车跑？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是学奶牛“哞——”学得最像，还是最喜欢当摇尾巴的小狗？下期最想听什么主题（火车 / 雪地），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 egg 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“咯咯声找到了，可是谷仓门到底是谁推开的？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。hay、hen、egg、cow、mud、dog 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/rooftop-starlight-mystery', label: '屋顶上看星星，拖着尾巴的光是谁？' },
      { path: '/stories/zoo-overnight-roar', label: '动物园过夜，半夜里的吼叫是谁？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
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

export async function generateMetadata({ params }: FarmBarnMysteryPageProps): Promise<Metadata> {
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

export default async function FarmBarnMysteryPage({ params }: FarmBarnMysteryPageProps) {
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
