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

type SnowCabinFootprintsMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/snow-cabin-footprints-mystery'
const DATE_PUBLISHED = '2026-12-14'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：雪地小木屋过夜，门口一串小脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小男孩在雪地小木屋过夜，半夜传来轻轻的敲门声，天亮门口有一串小脚印！家长照着念 12–15 分钟，孩子一边破案一边记住 boot、sled、fox、deer、yak、moon 6 个英文词。',
    },
    breadcrumbName: '雪地小木屋过夜，门口一串小脚印是谁的？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：雪地小木屋过夜，门口一串小脚印是谁的？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：boot、sled、fox、deer、yak、moon。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '雪地小木屋的门外，一串小小的脚印一步一步走到门口，半夜还传来轻轻的敲门声！今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：boot（靴子）、sled（雪橇）、fox（狐狸）、deer（鹿）、yak（牦牛）、moon（月亮）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：雪地门口一串小脚印',
        paragraphs: [
          '嘘——把小毯子裹紧，耳朵竖起来！昨天晚上下了一夜的雪，小男孩在雪地里的小木屋过夜。半夜里，门外传来轻轻的敲门声，一下、两下。天一亮推开门，雪地上有一串小小的脚印，一步一步走到小木屋门口！',
          '是谁半夜来敲门了？宝贝，你愿意当小男孩的小助手，顺着脚印，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：门口大大的靴子印 —— boot /ˈbut/ 靴子',
        paragraphs: [
          '天一亮，小男孩穿好衣服，推开小木屋的门。雪地上第一串脚印大大的、深深的，一步一个坑——那是昨天晚上他自己穿着靴子走回来的脚印呀！靴子踩在雪地里，咯吱咯吱响。',
          '宝贝快看，你的鞋子踩在地上，会留下什么样的脚印？大大的，还是小小的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Boot! /ˈbut/ 靴子！”',
          '来，把脚抬高高，假装穿着大靴子在雪地里走两步，咯吱咯吱：“Boot! /ˈbut/ 靴子！”',
          '视频：boot 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/boot',
          '可是靴子印旁边，还有两条长长的、平平的印子，像两条小路，一直滑到山坡下面。那是什么呢？',
        ],
        bullets: [
          '发音避坑：boot /ˈbut/ 中间的 /u/ 嘴唇收圆、拉长一点，结尾的 /t/ 轻轻收住，不要读成“不特”两个音节。',
          '延展 1 句日常英语：出门穿鞋时可以对孩子说：“Put on your boots.”（穿上你的靴子。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：山坡上长长的滑印 —— sled /ˈslɛd/ 雪橇',
        paragraphs: [
          '原来是雪橇！昨天傍晚，小男孩坐着雪橇从山坡上滑下来，雪橇底下两条长长的板子，在雪地上滑出两条平平的印子。难怪印子一直滑到小木屋门口。',
          '宝贝快想想，坐雪橇滑下山坡是什么感觉？快快的，还是慢慢的？你想不想试一试？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——S! S! Sled! /ˈslɛd/ 雪橇！”',
          '来，坐在地上，双手假装拉住雪橇的绳子，身体轻轻往后仰：“Sled! /ˈslɛd/ 雪橇！”',
          '视频：sled 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/sled',
          '雪橇印旁边，又出现一串小小的、圆圆的脚印，一步一步绕到木屋后面的大树边。脚印这么小，是谁的呢？',
        ],
        bullets: [
          '发音避坑：sled /ˈslɛd/ 开头 /sl/ 两个音连在一起读，中间嘴巴张开读 /ɛ/，不要读成“斯莱德”三个音节。',
          '延展 1 句日常英语：冬天看到雪橇时，可以指着说：“Look, a sled!”（看，一架雪橇！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：大树边小小的圆脚印 —— fox /ˈfɑks/ 狐狸',
        paragraphs: [
          '小男孩顺着小脚印走到大树边，树后面探出一张尖尖的小脸，耳朵竖得高高的，尾巴毛茸茸的——是一只小狐狸！它昨晚路过小木屋，在门口停了停，又绕到大树边去了。',
          '宝贝快看，狐狸的尾巴是什么样的？它的耳朵为什么竖得高高的？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“小脚印是狐狸的，可是雪地里还有更细的脚印，和一个毛茸茸的大影子，那又是谁？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fox! /ˈfɑks/ 狐狸！”',
          '来，把双手放在头顶，假装狐狸竖起的耳朵，再轻轻摇一摇大尾巴：“Fox! /ˈfɑks/ 狐狸！”',
          '视频：fox 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fox',
          '小狐狸跑远了。雪地里还有一串细细的脚印，像小小的梅花，一步一步走向远处的小山坡。',
        ],
        bullets: [
          '发音避坑：fox /ˈfɑks/ 开头的 /f/ 上牙轻轻碰下唇送气，结尾 /ks/ 连在一起轻轻收住，不要读成“福克斯”三个音节。',
          '延展 1 句日常英语：看绘本看到狐狸时，可以对孩子说：“The fox has a big tail.”（狐狸有一条大尾巴。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：雪地里细细的梅花印 —— deer /ˈdɪr/ 鹿',
        paragraphs: [
          '山坡边站着一只小鹿！它细细的腿踩在雪地里，脚印像一朵朵小梅花。它昨晚从小木屋旁边慢慢走过，一边走一边回头看，好像在说：这里好安静呀。',
          '宝贝快数数，小鹿有几条腿？它的脚印像什么花？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Deer! /ˈdɪr/ 鹿！”',
          '来，把双手举到头顶，张开手指假装小鹿的角，轻轻跳两步：“Deer! /ˈdɪr/ 鹿！”',
          '视频：deer 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/deer',
          '小鹿慢慢走远了。可是小木屋另一边，还有一串大大的、圆圆的脚印，旁边还有毛茸茸的影子印在雪地上。谁这么大呢？',
        ],
        bullets: [
          '发音避坑：deer /ˈdɪr/ 中间的 /ɪ/ 嘴巴微微张开、短促一点，结尾轻轻卷舌带过 /r/，不要读成“迪尔”两个音节。',
          '延展 1 句日常英语：在动物园看到鹿时，可以对孩子说：“Look at the deer.”（看那只鹿。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：木屋边毛茸茸的大影子 —— yak /ˈjæk/ 牦牛',
        paragraphs: [
          '是一头牦牛！它全身毛茸茸的，像穿了一件厚厚的大外套，站在雪地里一点也不怕冷。它昨晚慢慢走过小木屋，脚印大大的、圆圆的，还在门口停下来闻了闻。',
          '宝贝快想想，牦牛为什么不怕冷？它厚厚的毛像什么？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——Y! Y! Yak! /ˈjæk/ 牦牛！”',
          '来，把双臂抱在胸前，假装穿着厚厚的大外套，慢慢走两步：“Yak! /ˈjæk/ 牦牛！”',
          '视频：yak 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/yak',
          '牦牛也慢慢走远了。脚印都查清楚了，可是昨晚半夜，那个轻轻的敲门声，又是谁呢？小男孩抬起头——',
        ],
        bullets: [
          '发音避坑：yak /ˈjæk/ 开头的 /j/ 像轻轻说“耶”的开头，中间嘴巴张大读 /æ/，不要读成“亚克”两个音节。',
          '延展 1 句日常英语：看动物图片时，可以对孩子说：“The yak is not cold.”（牦牛不怕冷。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：天上圆圆的大灯 —— moon /ˈmun/ 月亮',
        paragraphs: [
          '原来昨晚半夜，风把雪吹到门上，轻轻敲着小木屋的门。而天上的月亮圆圆的、亮亮的，把雪地照得像撒了一层银粉，脚印才看得这么清楚。月亮陪了小木屋一整夜呢！',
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
        heading: '大结局：雪地脚印大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩站在小木屋门口，开始复盘今晚的案子：门口大大的靴子印是（停顿，等娃喊：Boot!），山坡上长长的滑印是（停顿，等娃喊：Sled!），大树边小小的圆脚印是（停顿，等娃喊：Fox!），雪地里细细的梅花印是（停顿，等娃喊：Deer!），木屋边毛茸茸的大影子是（停顿，等娃喊：Yak!），还有天上圆圆的大灯——（停顿，等娃喊：Moon!）。',
          '原来半夜敲门的是风吹来的雪，脚印是路过的小动物们留下的。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '靴子咯吱 boot，雪橇滑滑 sled；狐狸尾巴 fox，小鹿梅花 deer；牦牛毛毛 yak，月亮圆圆 moon！',
        ],
        bullets: [
          '第 1 关：boot /ˈbut/ 靴子——门口大大的、深深的靴子印。',
          '第 2 关：sled /ˈslɛd/ 雪橇——山坡上两条长长的滑印。',
          '第 3 关：fox /ˈfɑks/ 狐狸——大树边小小的圆脚印和毛茸茸的尾巴。',
          '第 4 关：deer /ˈdɪr/ 鹿——雪地里细细的梅花脚印。',
          '第 5 关：yak /ˈjæk/ 牦牛——木屋边毛茸茸的大影子。',
          '第 6 关：moon /ˈmun/ 月亮——天上圆圆的、照亮雪地的大灯。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去清晨的菜市场！摊位上少了一样东西，地上还留着一串湿湿的小脚印，是谁一大早来过？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是最喜欢坐雪橇滑下山坡，还是最喜欢学小狐狸竖耳朵？下期最想听什么主题（菜市场 / 幼儿园），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 fox 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“小脚印是狐狸的，可是雪地里还有更细的脚印和毛茸茸的大影子，那又是谁？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。boot、sled、fox、deer、yak、moon 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/train-night-lights-mystery', label: '坐火车去远方，窗外一串小灯是谁在跟着跑？' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
      { path: '/stories/farm-barn-mystery', label: '农场过夜，谷仓门半夜自己开了？' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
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

export async function generateMetadata({ params }: SnowCabinFootprintsMysteryPageProps): Promise<Metadata> {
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

export default async function SnowCabinFootprintsMysteryPage({ params }: SnowCabinFootprintsMysteryPageProps) {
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
