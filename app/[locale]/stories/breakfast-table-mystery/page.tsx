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

type BreakfastTableMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/breakfast-table-mystery'
const DATE_PUBLISHED = '2026-12-13'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：清晨厨房，早餐桌上少了一样东西，到底去哪了？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：清晨太阳照进厨房，小男孩洗完手回来，发现早餐桌上少了一样圆圆的宝贝！家长照着念 12–15 分钟，孩子一边破案一边记住 dish、cup、fork、juice、jelly、egg 6 个英文词。',
    },
    breadcrumbName: '清晨厨房，早餐桌上少了一样东西，到底去哪了？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：清晨厨房，早餐桌上少了一样东西，到底去哪了？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：dish、cup、fork、juice、jelly、egg。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '孩子每天早上坐到餐桌前，都会看见盘子、杯子、叉子和早餐，把这些熟悉的晨间画面放进破案故事里，比干巴巴抽认单词卡更容易让孩子记住。今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：dish（盘子）、cup（杯子）、fork（叉子）、juice（果汁）、jelly（果冻）、egg（蛋）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：清晨早餐桌少了一样宝贝',
        paragraphs: [
          '嘘——把被子盖好，闭上眼睛，我们一起坐上时光机，飞到金灿灿的早晨去！清晨七点半，太阳光哗啦啦洒进亮晶晶的厨房，早餐已经摆在木头餐桌上了。小男孩哼着歌去洗手间刷牙洗脸，可两分钟后他跑回餐桌前一看——哎呀！',
          '桌上的餐具和饮料都在，可正中间那个大盘子居然空空的！刚才妈妈明明放了一样白白圆圆的早餐宝贝在里面，怎么转眼就不见了？宝贝，你愿意当小男孩的小助手，顺着早餐桌上的小痕迹，把少掉的宝贝找回来吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：正中间空空的大盘子 —— dish /ˈdɪʃ/ 盘子',
        paragraphs: [
          '小男孩先踮起脚尖，凑近餐桌正中间的白色大盘子。盘子浅浅的、圆圆的，平时早饭都稳稳躺在里面。可现在，盘子干干净净、空空如也，只在盘子边沿留了一小圈微微的温热印子，像是那个圆宝贝刚刚还在这里待过。',
          '宝贝快想想，家里吃饭的大盘子是什么形状的？空盘子自己会跑吗？肯定是谁把里面的早餐宝贝推走啦！',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Dish! /ˈdɪʃ/ 盘子！”',
          '来，把两只手掌心朝上，拼成一个大大的圆盘子端在胸前，左看看右看看：“Dish! /ˈdɪʃ/ 盘子！”',
          '视频：dish 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/dish',
          '盘子自己不会跑，那拿走宝贝的“小家伙”力气大不大？小男孩把眼睛转向旁边那个装满水的杯子……',
        ],
        bullets: [
          '发音避坑：dish /ˈdɪʃ/ 中间的 /ɪ/ 短促收紧，不要拉长读成“弟许”；结尾的 /ʃ/ 像轻轻嘘一声“sh”，不要带出“许”的韵母。',
          '延展 1 句日常英语：摆餐具或端水果时，可以对孩子说：“Put it on the dish.”（把它放到盘子上。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：稳稳站着的小杯子 —— cup /ˈkʌp/ 杯子',
        paragraphs: [
          '盘子右边，放着一只蓝白花纹的小杯子。小男孩弯下腰仔细检查：杯子好端端地站着，里面的温水一滴也没有洒出来！只是杯子的把手轻轻往旁边偏了一点点，好像有谁贴着杯身悄悄钻过去时，不小心蹭了它一下。',
          '这下线索就清楚多啦！要是大风吹翻了桌子，杯子早就倒了；能贴着杯子钻过去、又没把杯子撞翻的，肯定是个轻手轻脚的小家伙！宝贝快猜猜，它个子是大大的，还是小小的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——C! C! Cup! /ˈkʌp/ 杯子！”',
          '来，把一只手握成空心小拳头当杯子，另一只手假装轻轻碰一下杯把，再稳稳扶正：“Cup! /ˈkʌp/ 杯子！”',
          '视频：cup 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/cup',
          '杯子没倒，小男孩又往盘子左边一瞧——原本摆得笔直的餐具，居然歪到了一边！',
        ],
        bullets: [
          '发音避坑：cup /ˈkʌp/ 中间的 /ʌ/ 嘴型放松短促，像轻轻说“啊”但更短；结尾的 /p/ 轻轻闭唇收住，不要拖出“普”字。',
          '延展 1 句日常英语：早上喝水或喝饮品时，可以对孩子说：“Hold your cup.”（端好你的杯子。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：指着桌边的小叉子 —— fork /ˈfɔrk/ 叉子',
        paragraphs: [
          '是一把亮晶晶的小叉子！平时妈妈总把它和盘子摆得整整齐齐，可现在这把小叉子斜斜地滑到了餐桌边上，尖尖的小叉齿刚好指着桌子右侧。小男孩蹲下头顺着叉尖往旁边看，呀，桌角亮晶晶的，好像反光了一点点金黄色的东西！',
          '宝贝快看看，小叉子的头上有几根尖尖的小齿？平时我们会用叉子叉什么早餐？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“空盘子、小杯子和小叉子都查过了，小叉子指着的方向到底藏着什么颜色的脚印？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fork! /ˈfɔrk/ 叉子！”',
          '来，把右手的三根手指并在一起伸直，假装一把小叉子“嗒”地轻轻叉起一颗小水果：“Fork! /ˈfɔrk/ 叉子！”',
          '视频：fork 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fork',
          '顺着小叉子指的方向走两步，小男孩在金黄色的玻璃壶旁边，发现了一串会发光的黄色小印子！',
        ],
        bullets: [
          '发音避坑：fork /ˈfɔrk/ 开头的 /f/ 上牙轻轻碰下唇送气，中间的 /ɔ/ 嘴唇收圆拉长再轻轻卷舌带过 /r/，结尾的 /k/ 轻收，不要读成“佛克”。',
          '延展 1 句日常英语：吃早餐或水果时，可以对孩子说：“Use your fork.”（用你的叉子。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：滴落两颗黄印子的果汁 —— juice /ˈdʒus/ 果汁',
        paragraphs: [
          '桌角摆着一瓶鲜榨橙汁，瓶口下面正滴着两颗金灿灿、亮晶晶的小果汁点点！再往旁边看，其中一颗果汁点点上，居然被人轻轻踩了一脚——桌面上印出两枚圆圆的、分着四瓣小花儿一样的湿脚印，一路往窗户边的椅子方向走去！',
          '宝贝快看，这串踩过橙汁的小印子，像小梅花还是像大鞋印？如果踩上去的时候脚丫是毛茸茸的，它会是谁呀？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——J! J! Juice! /ˈdʒus/ 果汁！”',
          '来，拿起一根看不见的吸管，闭上眼睛假装“咕噜咕噜”喝一口甜丝丝的橙汁：“Juice! /ˈdʒus/ 果汁！”',
          '视频：juice 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/juice',
          '顺着小湿脚印再往前，桌边还放着一小碟早餐配菜——红彤彤的、一碰就晃个不停！小家伙刚刚经过这里时，好像还好奇地戳了一下！',
        ],
        bullets: [
          '发音避坑：juice /ˈdʒus/ 开头的 /dʒ/ 像轻轻发“居”但不带出过多气音，中间的 /u/ 嘴唇收圆拉长，结尾的 /s/ 轻轻吐气收住，不要读成“朱丝”两个音节。',
          '延展 1 句日常英语：喝果汁时，可以对孩子说：“Have some juice.”（喝点果汁吧。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：留下小凹痕的果冻 —— jelly /ˈdʒɛli/ 果冻',
        paragraphs: [
          '是一小碟红彤彤、晶莹莹的草莓果冻！在英文早餐里，jelly 既可以指 Q 弹晃悠的果冻，也常指抹在面包片上的甜甜果酱。小男孩刚走近，就看见滑溜溜的果冻还在盘碟里左右轻轻晃悠着；凑近一瞧，果冻顶上印着一个小小的圆窝窝，碟子边还粘着一根软绵绵的橘色细毛！',
          '既留着小梅花湿脚印，又带着软绵绵的橘色细毛，还爱把圆圆的东西当球滚着玩——宝贝快大声猜猜，厨房里藏着的小家伙到底是谁？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——J! J! Jelly! /ˈdʒɛli/ 果冻！”',
          '来，学滑溜溜的果冻，站在原地把小肚子左右轻轻晃一晃：“一晃一晃——Jelly! /ˈdʒɛli/ 果冻！”',
          '视频：jelly 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/jelly',
          '橘色的小细毛一路延伸到桌旁那把晒着太阳的软椅上！小男孩屏住呼吸，踮着脚绕到椅子前面一看……',
        ],
        bullets: [
          '发音避坑：jelly /ˈdʒɛli/ 重音在前面，/dʒɛ/ 嘴巴半开短促，后面的 /li/ 舌尖轻抵上齿龈滑过，不要两个音节一样重读成“杰利”。',
          '延展 1 句日常英语：看到晃悠悠的果冻或早餐涂酱时，可以笑着说：“Look, sweet jelly!”（看，甜甜的果冻！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：阳光椅垫上暖暖的圆宝贝 —— egg /ˈɛɡ/ 蛋',
        paragraphs: [
          '哈哈！太阳光正暖洋洋地铺在软软的椅垫上，家里的小橘猫正团成一个小毛球打瞌睡——而它两只前爪中间，稳稳抱着的，正是盘子里少掉的那颗白白圆圆的水煮蛋！原来小橘猫以为盘子里的水煮蛋是一颗滑溜溜的白小球，先蹭了蹭杯子、拨歪了叉子、踩了一点橙汁、戳了一下果冻，最后把圆圆的蛋一路滚到暖和的椅垫上护着睡大觉，连蛋壳都完完整整、一点也没磕破！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——E! E! Egg! /ˈɛɡ/ 蛋！”',
          '快把两只手轻轻捧成一个圆窝，假装小心翼翼捧起这颗暖暖的水煮蛋，再把今晚查到的线索一个一个数出来，大声说：Egg! /ˈɛɡ/ 蛋！',
          '视频：egg 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/egg',
        ],
        bullets: [
          '发音避坑：egg /ˈɛɡ/ 开头嘴巴半开短促地说 /ɛ/，结尾的 /ɡ/ 轻轻收住，不要读成“爱格”两个音节。',
          '延展 1 句日常英语：吃早餐看到鸡蛋时，可以笑着说：“Look, a warm egg!”（看，一个暖暖的鸡蛋！）',
        ],
      },
      {
        heading: '大结局：清晨早餐桌大团圆（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩笑着轻轻摸了摸小橘猫的耳朵，把完好无损的水煮蛋捧回桌边，开始复盘今天的清晨大案：桌正中间空空的白色大（停顿，等娃喊：Dish!），旁边一滴也没洒的蓝白小（停顿，等娃喊：Cup!），斜斜指着桌边的亮晶晶小（停顿，等娃喊：Fork!），滴在桌角、留下小梅花脚印的金黄（停顿，等娃喊：Juice!），被戳出一个小圆窝、一碰就晃悠悠的红（停顿，等娃喊：Jelly!），还有最后在阳光椅垫上被小橘猫当成白小球抱着的暖暖的（停顿，等娃喊：Egg!）。',
          '原来清晨厨房里根本没有偷吃东西的小偷——只有一只以为鸡蛋是玩具球、想抱着圆球晒太阳的小橘猫！小男孩把鸡蛋剥好，和妈妈坐在阳光里吃完香喷喷的早饭。宝贝，今天的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆今晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '大盘空空 dish，小杯稳稳 cup；叉子斜斜 fork，果汁滴滴 juice；果冻晃晃 jelly，圆蛋暖暖 egg！',
        ],
        bullets: [
          '第 1 关：dish /ˈdɪʃ/ 盘子——清晨餐桌正中间、少了一样宝贝的白色大盘子。',
          '第 2 关：cup /ˈkʌp/ 杯子——站在盘子旁、一滴水也没洒的蓝白花纹杯子。',
          '第 3 关：fork /ˈfɔrk/ 叉子——被蹭歪在桌边、叉尖指着线索的小叉子。',
          '第 4 关：juice /ˈdʒus/ 果汁——瓶口滴在桌上、印出小梅花脚印的金黄橙汁。',
          '第 5 关：jelly /ˈdʒɛli/ 果冻——被小爪子戳出小圆窝、晃晃悠悠的红果冻。',
          '第 6 关：egg /ˈɛɡ/ 蛋——被小橘猫当成白小球、暖暖护在椅垫上的水煮蛋。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要背上小书包，去安静的图书馆找一串轻轻的“翻书”声！阅览桌最里面好像藏着一个小秘密，是谁把彩色书签夹进了大画册里？下期故事里又会藏着哪 6 个英文词？',
          '今晚这 6 个词里，孩子是学果冻“一晃一晃”笑得最开心，还是最喜欢捧着圆圆的鸡蛋当小侦探？想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 fork 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“空盘子、小杯子和小叉子都查过了，小叉子指着的方向到底是谁留下的脚印？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。dish、cup、fork、juice、jelly、egg 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/rainy-window-mystery', label: '雨夜窗边传来“滴答”声，是谁在敲阳台？' },
      { path: '/stories/train-night-lights-mystery', label: '坐火车去远方，窗外一串小灯是谁在跟着跑？' },
      { path: '/stories/farm-barn-mystery', label: '农场过夜，谷仓门半夜自己开了？' },
      { path: '/stories/kitchen-cookie-mystery', label: '凌晨小厨房的饼干失踪案' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-enlightenment', label: '儿童英语启蒙：0 基础从哪里开始' },
      { path: '/children-english-learning', label: '儿童英语学习：阶段目标与免费资源' },
      { path: '/children-english-cartoons', label: '儿童英文动画怎么选' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 13 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: BreakfastTableMysteryPageProps): Promise<Metadata> {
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

export default async function BreakfastTableMysteryPage({ params }: BreakfastTableMysteryPageProps) {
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
