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

type MorningMarketFootprintsMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/morning-market-footprints-mystery'
const DATE_PUBLISHED = '2026-12-14'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：清晨菜市场，摊位上少了一样东西，湿脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：清晨的菜市场刚开门，水果摊上少了一颗猕猴桃，地上留着一串湿湿的小脚印！家长照着念 12–15 分钟，孩子一边破案一边记住 apple、fish、melon、box、kiwi、onion 6 个英文词。',
    },
    breadcrumbName: '清晨菜市场，摊位上少了一样东西，湿脚印是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：清晨菜市场，摊位上少了一样东西，湿脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：apple、fish、melon、box、kiwi、onion。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '清晨的菜市场刚开门，水果摊上少了一颗猕猴桃，地上还有一串湿湿的小脚印，一步一步绕过好几个摊位！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：apple（苹果）、fish（鱼）、melon（甜瓜）、box（盒子）、kiwi（猕猴桃）、onion（洋葱）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：水果摊上少了一颗猕猴桃',
        paragraphs: [
          '嘘——把小毯子裹紧，耳朵竖起来！天刚蒙蒙亮，菜市场的大门吱呀一声打开了。小男孩跟着大人来买菜，刚走到水果摊边，就发现摆得整整齐齐的猕猴桃少了一颗，地上还留着一串湿湿的小脚印！',
          '是谁一大早来过？少的那颗猕猴桃去哪儿了？宝贝，你愿意当小男孩的小助手，顺着湿脚印，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：苹果摊边的湿脚印 —— apple /ˈæpəl/ 苹果',
        paragraphs: [
          '湿脚印先绕到苹果摊边。红红的苹果一个挨着一个，像一排小灯笼。脚印在苹果摊前停了停，又转了个弯——看来这位“客人”没有拿苹果，只是路过闻了闻。',
          '宝贝快看，苹果是什么颜色的？咬一口苹果，会发出什么声音？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——A! A! Apple! /ˈæpəl/ 苹果！”',
          '来，把双手捧在嘴边，假装抱着一颗大苹果，咔嚓咬一大口：“Apple! /ˈæpəl/ 苹果！”',
          '视频：apple 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/apple',
          '脚印离开苹果摊，一步一步往菜市场里面走，越走越湿。前面哗啦哗啦的水声，是从哪里来的呢？',
        ],
        bullets: [
          '发音避坑：apple /ˈæpəl/ 开头的 /æ/ 嘴巴张大、短促有力，结尾的 /pəl/ 轻轻带过，不要读成“阿婆”两个音节。',
          '延展 1 句日常英语：吃苹果时可以对孩子说：“I like apples.”（我喜欢苹果。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：鱼摊边的水洼 —— fish /ˈfɪʃ/ 鱼',
        paragraphs: [
          '原来是鱼摊！鱼摊边的地上有一小摊水，鱼在水里游来游去，尾巴一摆，水花溅了一地。湿脚印就是从这里开始的——那位“客人”先踩过鱼摊边的水洼，脚丫湿漉漉的，才在地上留下一串湿脚印。',
          '宝贝快想想，鱼在水里是怎么游的？它的尾巴往哪边摆？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fish! /ˈfɪʃ/ 鱼！”',
          '来，把双手合在一起，假装小鱼的尾巴，左右摆一摆：“Fish! /ˈfɪʃ/ 鱼！”',
          '视频：fish 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fish',
          '湿脚印离开鱼摊，绕到一个圆滚滚的大摊位后面，脚印在那里停了好一会儿。那里堆着什么呢？',
        ],
        bullets: [
          '发音避坑：fish /ˈfɪʃ/ 开头的 /f/ 上牙轻轻碰下唇送气，结尾的 /ʃ/ 嘴唇微微嘟起收住，不要读成“菲什”两个音节。',
          '延展 1 句日常英语：在菜市场看到鱼时，可以指着说：“Look, a fish!”（看，一条鱼！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：甜瓜摊后躲着谁 —— melon /ˈmɛlən/ 甜瓜',
        paragraphs: [
          '是甜瓜摊！一个个甜瓜圆滚滚的，堆得像小山。湿脚印在甜瓜堆后面绕了一圈，还留下一小撮软软的毛——那位“客人”在这里躲过一会儿，毛茸茸的，个子不大。',
          '宝贝快看，甜瓜是什么形状的？抱起来闻一闻，会是什么味道？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“湿脚印的主人毛茸茸的，还躲在甜瓜后面过，可是少的那颗猕猴桃到底去哪儿了？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——M! M! Melon! /ˈmɛlən/ 甜瓜！”',
          '来，把双臂张开，假装抱起一个圆滚滚的大甜瓜，轻轻晃一晃：“Melon! /ˈmɛlən/ 甜瓜！”',
          '视频：melon 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/melon',
          '湿脚印离开甜瓜摊，走到墙角一个空盒子旁边，脚印在盒子边转了好几圈。盒子里面，好像有什么东西在轻轻动。',
        ],
        bullets: [
          '发音避坑：melon /ˈmɛlən/ 第一个音节重读、嘴巴张开读 /ɛ/，结尾的 /lən/ 轻轻带过，不要读成“美伦”两个音节。',
          '延展 1 句日常英语：切甜瓜时可以对孩子说：“The melon is sweet.”（甜瓜很甜。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：墙角的空盒子在动 —— box /ˈbɑks/ 盒子',
        paragraphs: [
          '小男孩蹲下来，轻轻敲了敲盒子。盒子里面传来骨碌骨碌的声音，像有个圆圆的东西在里面滚来滚去。湿脚印在盒子边停下，就再也没有往前走了。',
          '宝贝快猜猜，盒子里面滚来滚去的，会是什么呢？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Box! /ˈbɑks/ 盒子！”',
          '来，把双手围成一个方方的大盒子，再假装掀开盖子往里看：“Box! /ˈbɑks/ 盒子！”',
          '视频：box 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/box',
          '小男孩慢慢打开盒子——里面骨碌骨碌滚着的，正是少的那颗毛茸茸的小东西！',
        ],
        bullets: [
          '发音避坑：box /ˈbɑks/ 中间的 /ɑ/ 嘴巴张大，结尾的 /ks/ 连在一起轻轻收住，不要读成“波克斯”三个音节。',
          '延展 1 句日常英语：收拾玩具时可以对孩子说：“Put it in the box.”（把它放进盒子里。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：盒子里滚着的猕猴桃 —— kiwi /ˈkiwi/ 猕猴桃',
        paragraphs: [
          '找到了！少的那颗猕猴桃就在盒子里，圆圆的、毛茸茸的，骨碌骨碌滚来滚去。原来它从水果摊上滚了下来，一路滚到墙角的空盒子里。可是，地上那串湿脚印，又是谁的呢？',
          '宝贝快看，猕猴桃外面是什么颜色的？切开以后，里面又是什么颜色的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——K! K! Kiwi! /ˈkiwi/ 猕猴桃！”',
          '来，把双手握成一个小圆球，假装猕猴桃骨碌骨碌滚两圈：“Kiwi! /ˈkiwi/ 猕猴桃！”',
          '视频：kiwi 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/kiwi',
          '就在这时，旁边的摊位后面传来“阿嚏”一声！谁在那里打喷嚏？',
        ],
        bullets: [
          '发音避坑：kiwi /ˈkiwi/ 两个音节都读 /i/，嘴角往两边拉开，读得轻快一点，不要读成“奇异果”的中文发音。',
          '延展 1 句日常英语：吃猕猴桃时可以对孩子说：“The kiwi is green inside.”（猕猴桃里面是绿色的。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：洋葱摊边的喷嚏声 —— onion /ˈʌnjən/ 洋葱',
        paragraphs: [
          '是洋葱摊！一颗颗洋葱堆在一起，味道冲冲的。摊位后面探出一张毛茸茸的小脸，眼睛眯成一条缝——是一只小猫！它一大早踩过鱼摊边的水洼，追着滚下来的猕猴桃跑，把它当成小球玩，一路追到盒子边；又躲在甜瓜后面歇了会儿，最后被洋葱的味道熏得打了个大喷嚏。湿脚印的案子，破啦！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——O! O! Onion! /ˈʌnjən/ 洋葱！”',
          '快把双手捂住鼻子，假装闻到冲冲的洋葱味，再把今晚查到的线索一个一个数出来，大声说：Onion! /ˈʌnjən/ 洋葱！',
          '视频：onion 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/onion',
        ],
        bullets: [
          '发音避坑：onion /ˈʌnjən/ 开头的 /ʌ/ 嘴巴微微张开、短促一点，中间的 /nj/ 连在一起读，不要读成“欧尼恩”三个音节。',
          '延展 1 句日常英语：切洋葱时可以对孩子说：“The onion makes me cry.”（洋葱让我流眼泪。）',
        ],
      },
      {
        heading: '大结局：菜市场湿脚印大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩把猕猴桃放回水果摊，开始复盘今晚的案子：湿脚印先绕过红红的（停顿，等娃喊：Apple!），又从水洼边的（停顿，等娃喊：Fish!）摊前开始，躲过圆滚滚的（停顿，等娃喊：Melon!），追到墙角的（停顿，等娃喊：Box!），盒子里滚着少的那颗（停顿，等娃喊：Kiwi!），最后在味道冲冲的（停顿，等娃喊：Onion!）摊边，小猫打了个大喷嚏。',
          '原来湿脚印是小猫的，猕猴桃是自己滚进盒子的。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '苹果红红 apple，鱼儿摆尾 fish；甜瓜圆圆 melon，盒子方方 box；猕猴桃滚滚 kiwi，洋葱冲冲 onion！',
        ],
        bullets: [
          '第 1 关：apple /ˈæpəl/ 苹果——苹果摊边停了停的湿脚印。',
          '第 2 关：fish /ˈfɪʃ/ 鱼——鱼摊边的水洼，湿脚印从这里开始。',
          '第 3 关：melon /ˈmɛlən/ 甜瓜——甜瓜堆后面躲过的小猫和一小撮毛。',
          '第 4 关：box /ˈbɑks/ 盒子——墙角骨碌骨碌响的空盒子。',
          '第 5 关：kiwi /ˈkiwi/ 猕猴桃——盒子里滚着的、少的那一颗。',
          '第 6 关：onion /ˈʌnjən/ 洋葱——洋葱摊边小猫的大喷嚏。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去幼儿园！教室里少了一样东西，窗边还留着一串小小的印子，是谁放学后回来过？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢假装咬苹果，还是最喜欢学小鱼摆尾巴？下期最想听什么主题（幼儿园 / 公园），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 melon 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“湿脚印的主人毛茸茸的，还躲在甜瓜后面过，可是少的那颗猕猴桃到底去哪儿了？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。apple、fish、melon、box、kiwi、onion 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/snow-cabin-footprints-mystery', label: '雪地小木屋过夜，门口一串小脚印是谁的？' },
      { path: '/stories/breakfast-table-mystery', label: '清晨厨房，早餐桌上少了一样东西，到底去哪了？' },
      { path: '/stories/farm-barn-mystery', label: '农场过夜，谷仓门半夜自己开了？' },
      { path: '/stories/kitchen-cookie-mystery', label: '凌晨小厨房的饼干失踪案' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-enlightenment', label: '儿童英语启蒙：0 基础从哪里开始' },
      { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
      { path: '/children-english-textbooks', label: '儿童英文教材怎么选' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 14 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: MorningMarketFootprintsMysteryPageProps): Promise<Metadata> {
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

export default async function MorningMarketFootprintsMysteryPage({ params }: MorningMarketFootprintsMysteryPageProps) {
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
