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

type FlowerShopMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/flower-shop-mystery'
const DATE_PUBLISHED = '2026-12-16'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：清晨花店柜台边的小花盆不见了，地板上留着一串小小的湿印子！家长照着念 12–15 分钟，孩子一边破案一边记住 ilex、yucca、vetch、nectar、vanilla、urn 6 个英文词。',
    },
    breadcrumbName: '清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：清晨的花店里，柜台边少了一样东西，小小的湿印子是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：ilex、yucca、vetch、nectar、vanilla、urn。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '清晨花店柜台边的小花盆不见了，地板上还留着一串小小的湿印子！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：ilex（冬青）、yucca（丝兰）、vetch（野豌豆）、nectar（花蜜）、vanilla（香草）、urn（瓮）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天出门或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：小花盆不见了',
        paragraphs: [
          '清晨的花店刚开门，阳光落在柜台边，一排排花儿还带着小水珠。小男孩把一小盆要送给奶奶的花放在柜台边，去看门边的绿叶。回来一看，小花盆不见了！地板上还留着一串小小的湿印子，一路弯向花架那头。',
          '是谁把小花盆带走了？那串小湿印子又是谁留下的？宝贝，你愿意当小男孩的小助手，顺着湿印子，把今晚的线索一个一个查清楚吗？记住哦，在花店里要牵好大人的手，地板有水慢慢走，不跑、不摘花，也不把不认识的果子放进嘴里。',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：门边结着红果子的冬青 —— ilex /ˈaɪlɛks/ 冬青',
        paragraphs: [
          '小男孩先蹲下来看湿印子旁边。门边的花盆里种着一棵冬青，绿绿的叶子中间结着一颗颗红红的小果子，像挂了许多小灯笼。妈妈笑着说：“冬青的果子红红的，看着就好，不摘下来，也不要吃。”',
          '宝贝快看，冬青的果子是什么颜色的？叶子是绿色的吗？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——I! I! Ilex! /ˈaɪlɛks/ 冬青！”',
          '来，把手指当小红果子，在空中点一点：“Ilex! /ˈaɪlɛks/ 冬青！”',
          '视频：ilex 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/ilex',
          '湿印子拐弯的地方，有一盆叶子长长尖尖的植物。',
        ],
        bullets: [
          '发音避坑：ilex /ˈaɪlɛks/ 重音在第一个音节，开头读 /aɪ/，结尾轻轻收住 /ks/，不要读成三个一样重的音节。',
          '延展 1 句日常英语：看见冬青可以对孩子说：“Red berries grow on the green ilex.”（红果子长在绿绿的冬青上。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：叶子长长尖尖的丝兰 —— yucca /ˈjʌkə/ 丝兰',
        paragraphs: [
          '原来那是一盆丝兰，叶子长长的、尖尖的，像许多把绿色小宝剑指向天空。妈妈牵着小男孩的手说：“丝兰的叶尖有点扎人，我们站远一点看，不伸手去碰。”',
          '宝贝快猜，丝兰的叶子是长还是短？叶尖是圆圆的还是尖尖的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——Y! Y! Yucca! /ˈjʌkə/ 丝兰！”',
          '来，把双手当长长的叶子，慢慢向上伸：“Yucca! /ˈjʌkə/ 丝兰！”',
          '视频：yucca 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/yucca',
          '丝兰下面的花架边，开着一串紫色的小花，湿印子一颗一颗往前伸。',
        ],
        bullets: [
          '发音避坑：yucca /ˈjʌkə/ 重音在第一个音节，开头读 /j/，中间读 /ʌ/，不要把开头读成“鱼”一样的音。',
          '延展 1 句日常英语：看丝兰时可以对孩子说：“The yucca has long pointy leaves.”（丝兰有长长尖尖的叶子。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：花架边紫色小花的野豌豆 —— vetch /ˈvɛtʃ/ 野豌豆',
        paragraphs: [
          '原来是一盆野豌豆，细细的藤爬在小架子上，开着一串一串紫色的小花，湿印子正从它旁边绕过去。妈妈说：“野豌豆的花小小的，紫紫的，挤在一起像一串小铃铛。”',
          '宝贝快想想，野豌豆的花是什么颜色的？它的藤是直直的还是弯弯爬的？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“湿印子查到花架边啦，可是小花盆到底去了哪里？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——V! V! Vetch! /ˈvɛtʃ/ 野豌豆！”',
          '来，把手指当小花，轻轻摇一摇：“Vetch! /ˈvɛtʃ/ 野豌豆！”',
          '视频：vetch 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/vetch',
          '就在这时，一只小蜜蜂嗡嗡地飞过来，停在紫色小花上。',
        ],
        bullets: [
          '发音避坑：vetch /ˈvɛtʃ/ 只有一个音节，结尾读 /tʃ/ 轻轻收住，不要读成两个音节。',
          '延展 1 句日常英语：看野豌豆时可以对孩子说：“Purple vetch grows by the fence.”（紫色的野豌豆长在篱笆边。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：小蜜蜂吸着的花蜜 —— nectar /ˈnɛktɚ/ 花蜜',
        paragraphs: [
          '小蜜蜂停在花上，正在吸花里甜甜的花蜜。妈妈小声说：“花蜜藏在花心里，甜甜的，是小蜜蜂的早餐。我们站远一点看，不伸手赶它，它吃饱了就会自己飞走。”',
          '宝贝快看，小蜜蜂在花上做什么？花蜜是甜的还是咸的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——N! N! Nectar! /ˈnɛktɚ/ 花蜜！”',
          '来，把手指当小蜜蜂，在空中慢慢飞一圈：“Nectar! /ˈnɛktɚ/ 花蜜！”',
          '视频：nectar 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/nectar',
          '小男孩吸了吸鼻子，空气里飘来一阵甜甜的香味。',
        ],
        bullets: [
          '发音避坑：nectar /ˈnɛktɚ/ 重音在第一个音节，结尾轻轻收住，不要把两个音节读得一样重。',
          '延展 1 句日常英语：看小蜜蜂时可以对孩子说：“The bee sips sweet nectar.”（小蜜蜂吸着甜甜的花蜜。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：香香甜甜的香草 —— vanilla /vəˈnɪlə/ 香草',
        paragraphs: [
          '原来花架上放着一盆香草，绿绿的叶子边挂着一个小香包，甜甜的香味轻轻飘出来。妈妈笑着说：“香草的香味甜甜的，闻起来像一小块蛋糕。”',
          '宝贝快猜，香草闻起来是什么味道？是香香的还是臭臭的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——V! V! Vanilla! /vəˈnɪlə/ 香草！”',
          '来，闭上眼睛，假装闻一闻香香的香草：“Vanilla! /vəˈnɪlə/ 香草！”',
          '视频：vanilla 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/vanilla',
          '湿印子到这里停住了，前面立着一只大大的瓮，瓮口盖着一块湿湿的布。',
        ],
        bullets: [
          '发音避坑：vanilla /vəˈnɪlə/ 重音在第二个音节，开头轻轻带过，不要把三个音节读得一样重。',
          '延展 1 句日常英语：闻香草时可以对孩子说：“Vanilla smells sweet.”（香草闻起来甜甜的。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：花架边大大的瓮 —— urn /ˈɝn/ 瓮',
        paragraphs: [
          '找到了！小花盆就放在大瓮里面，瓮里有清清的水，湿布盖在瓮口——原来店员阿姨怕清晨的太阳晒干小花盆，先把花盆放进瓮里保湿，地板上的湿印子是她浇花时水壶滴下的水。清晨花店的案子，破啦！',
          '店员阿姨把小花盆递给小男孩。小男孩抱着小花盆，笑得眼睛弯弯的：“谢谢阿姨帮我的花喝水。”离开花店前，还记得牵好大人的手，慢慢走哦。',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——U! U! Urn! /ˈɝn/ 瓮！”',
          '快用双臂围一个大大的圆，再把今晚查到的线索一个一个数出来，大声说：Urn! /ˈɝn/ 瓮！',
          '视频：urn 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/urn',
        ],
        bullets: [
          '发音避坑：urn /ˈɝn/ 只有一个音节，中间的音要卷着舌头轻轻带过，不要读成两个音节。',
          '延展 1 句日常英语：看瓮时可以对孩子说：“The urn holds cool water.”（瓮里装着清清凉凉的水。）',
        ],
      },
      {
        heading: '大结局：清晨花店大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在花店里，开始复盘今晚的案子：门边结着红果子的是（停顿，等娃喊：Ilex!），叶子长长尖尖的是（停顿，等娃喊：Yucca!），花架边开紫色小花的是（停顿，等娃喊：Vetch!），小蜜蜂吸着的是（停顿，等娃喊：Nectar!），香香甜甜的是（停顿，等娃喊：Vanilla!），最后小花盆藏着的地方是（停顿，等娃喊：Urn!）。',
          '原来没有人拿走小花盆，是店员阿姨把它放进瓮里保湿啦。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天出门或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '冬青 ilex，丝兰 yucca；野豌豆 vetch，花蜜 nectar；香草 vanilla，瓮 urn！',
        ],
        bullets: [
          '第 1 关：ilex /ˈaɪlɛks/ 冬青——门边结着红果子的冬青。',
          '第 2 关：yucca /ˈjʌkə/ 丝兰——叶子长长尖尖的丝兰。',
          '第 3 关：vetch /ˈvɛtʃ/ 野豌豆——花架边紫色小花的野豌豆。',
          '第 4 关：nectar /ˈnɛktɚ/ 花蜜——小蜜蜂吸着的花蜜。',
          '第 5 关：vanilla /vəˈnɪlə/ 香草——香香甜甜的香草。',
          '第 6 关：urn /ˈɝn/ 瓮——花架边大大的瓮。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去傍晚的灯塔边！石阶上少了一样东西，石头上还留着一串小小的印子，是谁在灯塔边走来走去？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是最喜欢红红的冬青果子，还是最喜欢香香的香草？下期最想听什么主题（傍晚灯塔 / 清晨花店），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 vetch 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“湿印子查到花架边啦，可是小花盆到底去了哪里？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。ilex、yucca、vetch、nectar、vanilla、urn 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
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
      { path: '/stories/rain-meadow-mystery', label: '雨后草地上，草叶边少了一样东西，小小的亮印子是谁的？' },
      { path: '/stories/stream-stone-mystery', label: '小溪边，石头上少了一样东西，小小的湿印子是谁的？' },
      { path: '/stories/lake-sunrise-mystery', label: '湖边清晨，岸边少了一样东西，小小的脚印是谁的？' },
      { path: '/stories/mountain-cabin-mystery', label: '山脚小木屋边，台阶上少了一样东西，小小的泥印子是谁的？' },
      { path: '/stories/dock-boat-mystery', label: '码头边，木板上少了一样东西，小小的湿印子是谁的？' },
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

export async function generateMetadata({ params }: FlowerShopMysteryPageProps): Promise<Metadata> {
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

export default async function FlowerShopMysteryPage({ params }: FlowerShopMysteryPageProps) {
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
