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

type RainyWindowMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/rainy-window-mystery'
const DATE_PUBLISHED = '2026-12-13'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：雨夜窗边传来“滴答”声，是谁在敲阳台？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：下雨的夜晚，卧室窗边和阳台传来有节奏的“滴答、滴答”声，好像有谁在轻轻敲玻璃！家长照着念 12–15 分钟，孩子一边破案一边记住 drizzle、fog、gale、ivy、gecko、bulb 6 个英文词。',
    },
    breadcrumbName: '雨夜窗边传来“滴答”声，是谁在敲阳台？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：雨夜窗边传来“滴答”声，是谁在敲阳台？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：drizzle、fog、gale、ivy、gecko、bulb。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '雨夜里的“滴答、滴答”声，比干巴巴抽认单词卡更能抓住孩子的好奇心。今晚不用备课、不用翻译，你只需要照着这篇互动推理故事念：每一关都藏着一个英文词，孩子猜一次、喊一次、做一次动作，词就记住了。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关。',
          '今晚要查清的 6 个线索词：drizzle（毛毛雨）、fog（雾）、gale（大风）、ivy（常春藤）、gecko（壁虎）、bulb（灯泡）。',
          '读完别急着合上：文末有 6 词睡前复习卡和顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：雨夜窗边响起“滴答、滴答”',
        paragraphs: [
          '嘘——把小枕头垫好，耳朵竖起来！今天晚上，外面下起了夜雨，小男孩刚准备关灯睡觉，忽然听见窗边和阳台那边传来一串有节奏的响声：“滴答、滴答……叮！滴答、滴答……叮！”好像有谁站在雨夜的阳台上，轻轻敲着玻璃和花盆！',
          '小男孩一下子翻身坐起来：大晚上的大家都睡了，阳台门也关得好好的，是谁在外面一拍一拍地敲“滴答”？宝贝，你愿意当他的小助手，贴在窗边，把今晚的线索一个一个查清楚吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：窗外细细落下的小雨丝 —— drizzle /ˈdrɪzəl/ 毛毛雨',
        paragraphs: [
          '小男孩先踮着脚凑到窗玻璃前：外面的天空黑黑的，没有哗啦哗啦的大暴雨，只有细细密密的毛毛雨，像一根根银色的小丝线，轻轻飘下来。玻璃上只沾着很小很小的水点点，一点儿也不重。',
          '毛毛雨这么轻柔，落在地上悄无声息，怎么会敲出那么清脆的“滴答、叮”呢？宝贝快听听，毛毛雨落下来的时候，声音是大大的“哗啦”，还是轻轻的“沙沙”？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Drizzle! /ˈdrɪzəl/ 毛毛雨！”',
          '来，把两只手举到头顶，十根手指轻轻往下抖一抖，学细细的小雨丝慢慢落下来：“Drizzle! /ˈdrɪzəl/ 毛毛雨！”',
          '视频：drizzle 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/drizzle',
          '毛毛雨太轻柔，自己敲不出清脆的响声。小男孩想再看清阳台的角落，可是玻璃外面忽然飘过一片白茫茫的东西，把阳台遮得像盖了一层纱！',
        ],
        bullets: [
          '发音避坑：drizzle /ˈdrɪzəl/ 开头的 /dr/ 像轻轻发“捉”再带一点卷舌，中间的 /ɪ/ 短促收紧，结尾的 /əl/ 舌尖轻轻抵住上颚，不要读成“德瑞佐”。',
          '延展 1 句日常英语：下雨天看到细细的小雨时，可以对孩子说：“Look, a light drizzle.”（看，下着毛毛雨呢。）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：窗外白茫茫的小面纱 —— fog /ˈfɑɡ/ 雾',
        paragraphs: [
          '原来是一团白茫茫的雾！它像一大朵走丢了的白云，低低地浮在阳台外面，把远处的路灯和小树都藏起来了。小男孩哈了一口气，拿小手背擦亮玻璃上的水汽，仔细听——雾气飘过来时静悄悄的，连一点风声都没有。',
          '白雾软绵绵的，当然也不会敲玻璃。宝贝快想想，外面有雾的时候，远处的小房子是看得清清楚楚，还是藏进白面纱里了？雾会发出声音吗？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fog! /ˈfɑɡ/ 雾！”',
          '来，把两只手张开在眼睛前面轻轻左右挥一挥，假装穿过白茫茫的雾气找东西：“Fog! /ˈfɑɡ/ 雾！”',
          '视频：fog 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fog',
          '就在这时，窗外突然“呼——”地吹过一阵气流！白雾一下子散开了一大半，紧接着，阳台那边的“滴答、滴答”声突然变快了！',
        ],
        bullets: [
          '发音避坑：fog /ˈfɑɡ/ 开头的 /f/ 上牙轻轻碰下唇送气，中间的 /ɑ/ 嘴巴张大短促，结尾的 /ɡ/ 轻轻收住，不要读成“佛格”两个音节。',
          '延展 1 句日常英语：清晨或雨夜看到外面起雾时，可以对孩子说：“There is fog outside.”（外面有雾。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：呼呼吹过阳台的小推手 —— gale /ˈɡeɪl/ 大风',
        paragraphs: [
          '是一阵大风！它呼呼地穿过夜空，一下子把阳台上的雾吹得远远的，还把挂在阳台边的衣架吹得微微晃动。小男孩竖起耳朵一听：大风一吹过来，“滴答、滴答、嗒”就响得特别快；大风一停下来，“滴答”声又慢慢变成一拍接一拍！',
          '宝贝快猜猜，大风自己会滴水吗？它一定是吹动了阳台上的什么东西，才让雨滴掉得这么快，对不对？',
          '如果打算分 2 个晚上讲完，讲完这一关就是最佳“下集预告”断点！你可以对孩子说：“毛毛雨、白雾和大风都查过了，风一吹就加快的滴答声，到底是阳台上谁发出来的？明天晚上我们接着查！”如果孩子精神还很好，就继续闯第 4 关。小侦探，举起放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Gale! /ˈɡeɪl/ 大风！”',
          '来，鼓起腮帮子“呼——”吹出一大口气，再用双手假装大风左右摇晃小树枝：“Gale! /ˈɡeɪl/ 大风！”',
          '视频：gale 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/gale',
          '大风刚吹过，窗框外面就有几片绿油油、湿漉漉的叶子，轻轻擦着玻璃晃了过来！',
        ],
        bullets: [
          '发音避坑：gale /ˈɡeɪl/ 中间的 /eɪ/ 从“诶”平滑到“伊”，结尾的 /l/ 舌尖顶住上齿龈，不要读成“盖欧”或吞掉尾音。',
          '延展 1 句日常英语：刮大风时指着摇晃的树枝，可以对孩子说：“A gale shakes the trees.”（大风把树摇晃起来啦。）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：爬到窗边的绿叶藤 —— ivy /ˈaɪvi/ 常春藤',
        paragraphs: [
          '原来是阳台花架上的常春藤！它长长的、绿绿的，顺着栏杆一直爬到窗户边。毛毛雨落满了一片片小叶子，叶尖儿攒成一颗颗亮晶晶的小水珠；大风一吹，常春藤晃一晃，水珠就排着队往下掉！',
          '宝贝快看，常春藤的叶子是什么颜色的？水珠挂在叶尖上的时候，是圆圆的，还是方方的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——I! I! Ivy! /ˈaɪvi/ 常春藤！”',
          '来，把两只手臂弯弯绕绕地举起来，像常春藤一样顺着墙慢慢往上爬，再轻轻摇摇手掌：“Ivy! /ˈaɪvi/ 常春藤！”',
          '视频：ivy 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/ivy',
          '就在小男孩盯着常春藤叶尖数水珠的时候，窗玻璃边突然有什么绿色的小影子轻轻动了一下！难道还有一个小家伙正躲在叶子旁边敲窗户？',
        ],
        bullets: [
          '发音避坑：ivy /ˈaɪvi/ 重音在开头的 /aɪ/，像字母 I 的读音一样饱满拉开，后面的 /vi/ 上牙轻碰下唇带一点震动，不要读成“艾威”。',
          '延展 1 句日常英语：在墙边或阳台看到爬藤植物时，可以指着说：“Green ivy climbs the wall.”（绿色的常春藤爬上墙啦。）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：悄悄趴在玻璃上的小访客 —— gecko /ˈɡɛkoʊ/ 壁虎',
        paragraphs: [
          '小男孩屏住呼吸贴近玻璃仔细一看——哇，是一只小小的绿色壁虎！它张开四只长着小吸盘的脚丫，稳稳地吸在窗玻璃外面，黑溜溜的小眼睛一眨一眨，好像在说：“外面下雨啦，我在这里躲一躲。”它爬起来轻飘飘的，一点声音也没有——原来发出“滴答”声的也不是小壁虎！',
          '宝贝快想想，小壁虎为什么不会从滑溜溜的玻璃上掉下来？它走路的时候声音大，还是静悄悄的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Gecko! /ˈɡɛkoʊ/ 壁虎！”',
          '来，把五根手指张开轻轻贴在墙面或床头，假装小壁虎用小吸盘静悄悄地往上爬：“Gecko! /ˈɡɛkoʊ/ 壁虎！”',
          '视频：gecko 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/gecko',
          '小壁虎也不敲窗户！水珠从常春藤叶尖落下去，到底是滴在了阳台的什么东西上，才会一直“滴答、叮咚”响个不停？阳台下面黑漆漆的看不清，小男孩踮起脚尖，伸手按向墙边那个小开关……',
        ],
        bullets: [
          '发音避坑：gecko /ˈɡɛkoʊ/ 重音在前面，/ɡɛ/ 嘴巴半开短促，后面的 /koʊ/ 嘴唇慢慢收圆，不要读成“盖克”。',
          '延展 1 句日常英语：看到墙上的小壁虎或壁虎绘本时，可以说：“A tiny gecko is on the wall.”（墙上有一只小壁虎。）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：啪嗒亮起来的阳台小太阳 —— bulb /ˈbʌlb/ 灯泡',
        paragraphs: [
          '啪嗒！阳台上那个圆圆的玻璃灯泡亮起来了！暖黄色的光像一颗大大的小星星，一下子照亮了整片阳台。小男孩顺着常春藤往下一看，终于笑出声来：原来叶子正下方，放着一个倒扣过来的小花盆托盘，毛毛雨顺着常春藤攒成大水珠，一滴一滴正好砸在盆底上，“滴答、叮咚”响得可清脆了！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Bulb! /ˈbʌlb/ 灯泡！”',
          '快把双手举过头顶，先握成圆圆的小拳头，再“啪”地张开五根手指当亮晶晶的小灯泡，再把今晚查到的线索一个一个数出来，大声说：Bulb! /ˈbʌlb/ 灯泡！',
          '视频：bulb 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/bulb',
        ],
        bullets: [
          '发音避坑：bulb /ˈbʌlb/ 中间的 /ʌ/ 短促放松，结尾的 /lb/ 舌尖先轻抬顶住上齿龈做 /l/，再双唇闭拢轻发出 /b/，不要读成“巴布”。',
          '延展 1 句日常英语：晚上开灯时，可以对孩子说：“The bulb lights up our room.”（灯泡把我们的房间照亮啦。）',
        ],
      },
      {
        heading: '大结局：雨夜阳台小乐队（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩轻轻关上阳台灯，钻回暖暖的被窝，开始复盘今晚的案子：窗外细细落下的小雨丝是（停顿，等娃喊：Drizzle!），白茫茫遮住远处的小面纱是（停顿，等娃喊：Fog!），呼呼吹过阳台的大风是（停顿，等娃喊：Gale!），爬在窗边滴着水珠的绿叶藤是（停顿，等娃喊：Ivy!），悄悄贴在玻璃上躲雨的小动物是（停顿，等娃喊：Gecko!），还有啪嗒一声照亮全场的暖黄色（停顿，等娃喊：Bulb!）。',
          '原来雨夜窗边的“滴答”声根本不是谁在敲窗户——是大风摇晃常春藤，把毛毛雨送到了小盆底上，小壁虎也在玻璃边静静听音乐呢。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '雨丝细细 drizzle，白雾蒙蒙 fog；大风呼呼 gale，绿藤爬墙 ivy；壁虎贴窗 gecko，灯泡亮亮 bulb！',
        ],
        bullets: [
          '第 1 关：drizzle /ˈdrɪzəl/ 毛毛雨——窗外细细密密飘下来的银色小雨丝。',
          '第 2 关：fog /ˈfɑɡ/ 雾——把阳台和远方遮得模模糊糊的白雾气。',
          '第 3 关：gale /ˈɡeɪl/ 大风——呼呼吹散白雾、让水滴加速落下的大风。',
          '第 4 关：ivy /ˈaɪvi/ 常春藤——爬到窗边、叶尖挂满小水珠的绿叶藤。',
          '第 5 关：gecko /ˈɡɛkoʊ/ 壁虎——用小吸盘悄悄贴在玻璃外面躲雨的小壁虎。',
          '第 6 关：bulb /ˈbʌlb/ 灯泡——啪嗒一按开关就暖暖亮起来的阳台灯泡。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要在安静的书房里找一串小小“沙沙”声！书架最高的那一层好像有什么东西轻轻动了一下，是谁在书堆后面捉迷藏？下期故事里又会藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是学大风“呼——”吹气最起劲，还是最喜欢当静悄悄爬玻璃的小壁虎？想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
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
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 gale 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“毛毛雨、白雾和大风都查过了，风一吹就加快的滴答声到底是谁发出来的？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。drizzle、fog、gale、ivy、gecko、bulb 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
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
      { path: '/stories/farm-barn-mystery', label: '农场过夜，谷仓门半夜自己开了？' },
      { path: '/stories/rooftop-starlight-mystery', label: '屋顶上看星星，拖着尾巴的光是谁？' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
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

export async function generateMetadata({ params }: RainyWindowMysteryPageProps): Promise<Metadata> {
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

export default async function RainyWindowMysteryPage({ params }: RainyWindowMysteryPageProps) {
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
