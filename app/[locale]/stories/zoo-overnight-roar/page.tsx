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

type ZooOvernightRoarPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/zoo-overnight-roar'
const DATE_PUBLISHED = '2026-12-11'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：动物园过夜，半夜里的吼叫是谁？睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：小男孩在动物园过夜，半夜传来一声轻轻的吼叫！家长照着念 12–15 分钟，孩子一边破案一边记住 lion、goat、duck、pig、deer、zoo 6 个英文词。',
    },
    breadcrumbName: '动物园过夜，半夜里的吼叫是谁？',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：动物园过夜，半夜里的吼叫是谁？睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：lion、goat、duck、pig、deer、zoo。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '每次拿单词卡教 3–6 岁孩子学英语，是不是经常一分钟就破功？你指着卡片念十遍，娃扭头跑去玩积木；好不容易安静坐下来，听两句又开始打哈欠。其实不是孩子记不住英文，而是脱离了故事和画面的“干背”，大人都觉得无聊，何况还没识字的学龄前小孩。今晚换个玩法——不用备课、不用翻译，你只需要照着这篇互动推理故事念。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关，悬念留到明天更好玩。',
          '今晚要查清的 6 个线索词：lion（狮子）、goat（山羊）、duck（鸭子）、pig（猪）、deer（鹿）、zoo（动物园）。',
          '读完别急着合上：文末有 6 词睡前复习卡和 3 句顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：动物园过夜的第一声吼叫',
        paragraphs: [
          '嘘——快把耳朵贴过来！今天晚上，小男孩要在动物园里过夜！天黑了，动物园的大门轻轻关上，路灯一盏一盏亮起来，整个动物园安安静静的，只有风吹树叶的沙沙声。小男孩抱着小毯子，住进了动物园门口的小木屋。',
          '半夜里，忽然传来一声轻轻的吼叫——“嗷呜——”很轻、很远，像有人在黑暗里练嗓子！小男孩一下子坐了起来：是谁半夜不睡觉，在动物园里练嗓子？宝贝，你愿意当他的小助手，一起查清这声吼叫是谁发出来的吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：金色鬃毛在月光下抖了抖 —— lion /ˈlaɪən/ 狮子',
        paragraphs: [
          '小男孩提着小手电，轻手轻脚走到狮子园门口。月光照进来，狮子正趴在石头上打盹，金色的鬃毛像一朵大大的向日葵。忽然，狮子的耳朵动了动，鬃毛轻轻抖了抖，喉咙里发出一声低低的“嗷呜——”！',
          '啊！半夜里的吼叫，难道就是狮子发出来的？小男孩屏住呼吸，仔细听：狮子的吼声又轻又短，像在说梦话。宝贝快看，狮子的鬃毛是什么颜色的？它的嘴巴是张开的，还是闭着的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——L! L! Lion! /ˈlaɪən/ 狮子！”',
          '来，把两只手张开放在脸旁边，假装自己有一圈金色的大鬃毛，再张大嘴巴轻轻吼一声：“Lion! /ˈlaɪən/ 狮子！”',
          '可是，狮子吼完一声就继续打盹了，根本不像在练嗓子。吼叫声明明还在继续，从山羊圈那边传了过来——“咩——咩——”！',
          '视频：lion 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/lion',
        ],
        bullets: [
          '发音避坑：lion /ˈlaɪən/ 第一个音节 /laɪ/ 像“莱”要响亮，第二个音节 /ən/ 轻而短，不要读成“赖安”两个重音。',
          '延展 1 句日常英语：看到狮子图片或玩具时，可以指着说：“Look! A big lion!”（快看！一只大狮子！）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：胡子一翘一翘的山羊 —— goat /ˈɡoʊt/ 山羊',
        paragraphs: [
          '山羊圈里，白山羊正站在干草堆旁边，下巴上的小胡子一翘一翘的。它一边嚼着干草，一边轻轻叫着：“咩——咩——”叫一声，停一下，再叫一声，像在和谁说话！',
          '小男孩凑近一看，山羊的食槽边上，干草被拱成了一个小小的圆形，中间还留着几个圆圆的小脚印！是谁半夜来过山羊圈，踩出这一串小脚印？宝贝快找找，山羊的胡子长在哪里？它的角是弯弯的，还是直直的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——G! G! Goat! /ˈɡoʊt/ 山羊！”',
          '来，把一只手放在下巴上，假装自己有一撮小胡子，再学山羊轻轻叫两声：“Goat! /ˈɡoʊt/ 山羊！”',
          '小男孩正要继续查，忽然听见池塘那边传来“扑通”一声水响——水面上荡开一圈一圈的涟漪，有什么东西刚刚跳进了水里！',
          '视频：goat 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/goat',
        ],
        bullets: [
          '发音避坑：goat /ˈɡoʊt/ 中间的 /oʊ/ 是双元音，嘴型从圆到扁轻轻滑动，像说“勾”但要收住；结尾的 /t/ 轻轻顶住上齿，不要拖出“特”字。',
          '延展 1 句日常英语：看到山羊或羊的图片时，可以对孩子说：“The goat eats grass.”（山羊在吃草。）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：池塘里荡开涟漪的鸭子 —— duck /ˈdʌk/ 鸭子',
        paragraphs: [
          '小男孩跑到池塘边，月光照在水面上，亮亮的像一面小镜子。一只鸭子正浮在水面上，扁扁的嘴巴一张一合，尾巴一翘，脚掌一蹬，“扑通”又钻进水里，再冒出来时，嘴里叼着一根水草！',
          '原来池塘边的涟漪，就是鸭子游泳荡出来的！可是，鸭子半夜不睡觉，在水里游来游去做什么呢？宝贝快看，鸭子的嘴巴是尖尖的，还是扁扁的？它的脚掌划水的时候，是快快的，还是慢慢的？',
          '如果打算分 2 个晚上讲完，讲完这一关的微悬念就是最佳“下集预告”断点！你可以对孩子说：“半夜游泳的鸭子到底在找什么？明天晚上我们接着查！”如果孩子精神还很好，就趁热继续闯第 4 关。小侦探，举起我们的放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Duck! /ˈdʌk/ 鸭子！”',
          '来，把两只手并在一起当扁扁的鸭嘴，一张一合，再扭扭小屁股学鸭子走路：“Duck! /ˈdʌk/ 鸭子！”',
          '视频：duck 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/duck',
          '小男孩顺着池塘边的小脚印继续往前找。脚印一路走到泥坑边，泥坑里传来一阵轻轻的“呼噜、呼噜”声——有什么东西，正在泥坑里打滚！',
        ],
        bullets: [
          '发音避坑：duck /ˈdʌk/ 中间的 /ʌ/ 嘴型放松、短促，像轻轻说“啊”但更短；结尾的 /k/ 轻轻收住，不要拖出“克”字。',
          '延展 1 句日常英语：洗澡玩水时，可以笑着说：“Quack, quack! A duck!”（嘎嘎！一只鸭子！）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：泥坑里打滚的粉红小猪 —— pig /ˈpɪɡ/ 猪',
        paragraphs: [
          '泥坑边上，一只粉红的小猪正躺在软软的泥里，肚皮朝天，四只小蹄子翘在半空，鼻子里发出“呼噜、呼噜”的声音，舒服得直哼哼！它的身上沾满了泥点子，只有一双圆溜溜的眼睛亮亮的。',
          '小男孩忍不住笑了：原来泥坑里的动静，就是小猪在打滚！可是，小猪半夜不睡觉，在泥坑里打滚做什么呢？宝贝快看，小猪的鼻子是圆圆的，还是尖尖的？它的尾巴是卷卷的，还是直直的？',
          '小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——P! P! Pig! /ˈpɪɡ/ 猪！”',
          '来，学小猪的样子，把鼻子皱起来“哼哼”两声，再原地转个圈假装在泥坑里打滚：“Pig! /ˈpɪɡ/ 猪！”',
          '视频：pig 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/pig',
          '小男孩刚要离开泥坑，忽然发现前面的草地上，站着一个高高的、安安静静的影子——一对大大的鹿角，在月光下闪闪发光！',
        ],
        bullets: [
          '发音避坑：pig /ˈpɪɡ/ 中间的 /ɪ/ 短促、开口小，像轻轻说“一”但更短；结尾的 /ɡ/ 是浊音，轻轻振动声带收住，不要读成“皮克”。',
          '延展 1 句日常英语：看到小猪玩具或图片时，可以对孩子说：“The pig rolls in the mud!”（小猪在泥里打滚！）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：月光下闪闪发光的鹿角 —— deer /ˈdɪr/ 鹿',
        paragraphs: [
          '草地上站着一只鹿！它的鹿角像两棵小小的树杈，在月光下闪闪发光。鹿一动不动，大眼睛看着小男孩，耳朵轻轻转了转——忽然，它低下头，用鼻子轻轻拱了拱草地，草地上露出了一串小小的、爱心形状的脚印！',
          '原来，今晚动物园里的小脚印，都是这只鹿留下的！它半夜出来散步，从狮子园走到山羊圈，又走到池塘边，最后来到泥坑旁。宝贝快看，鹿的角像什么？它的脚印是什么形状的？',
          '小侦探口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——D! D! Deer! /ˈdɪr/ 鹿！”',
          '来，把两只手举到头顶，张开手指假装一对大大的鹿角，再轻轻跳两步：“Deer! /ˈdɪr/ 鹿！”',
          '视频：deer 的 10 秒真实小视频已经上线——Instagram：https://www.instagram.com/reel/DgpDXchP1jj/ ；TikTok：https://www.tiktok.com/@bitcoinlion/video/7716443943688359188 ；也可以在它的单词页直接看：https://enwords.com/zh/words/deer',
          '可是，小男孩还是不明白：半夜里的那一声吼叫，到底是谁发出来的呢？狮子在打盹，山羊在吃草，鸭子在游泳，小猪在打滚，鹿在散步——没有一个在练嗓子！小男孩抬起头，看向动物园的大门——大门上，挂着一块大大的牌子……',
        ],
        bullets: [
          '发音避坑：deer /ˈdɪr/ 中间的 /ɪr/ 要卷舌轻收，像说“迪儿”但合成一个音，不要读成“低尔”两个字。',
          '延展 1 句日常英语：看到鹿的图片时，可以对孩子说：“Look! A deer with big antlers!”（快看！一只长着大鹿角的鹿！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：大门上那块会“说话”的牌子 —— zoo /ˈzu/ 动物园',
        paragraphs: [
          '小男孩走到动物园大门口，抬头一看，大门上挂着一块大大的牌子，上面写着一个词——ZOO！牌子旁边，还画着狮子、山羊、鸭子、小猪和鹿，大家挤在一起，像在拍一张大合影！',
          '小男孩忽然全明白了：半夜里的吼叫，根本不是哪一只动物在练嗓子——是整个动物园都在说梦话！狮子打盹时轻轻吼了一声，山羊吃草时轻轻叫了两声，鸭子游泳时扑通了一声，小猪打滚时呼噜了一声，鹿散步时踩出了一串脚印——大家的声音合在一起，就变成了一声轻轻的、远远的吼叫！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——Z! Z! Zoo! /ˈzu/ 动物园！”',
          '快张开双臂，假装自己就是整个动物园的大门，再把今晚见到的动物一个一个数出来，大声说：Zoo! /ˈzu/ 动物园！',
          '天快亮了，狮子伸了个懒腰，山羊抖了抖胡子，鸭子游回了岸边，小猪从泥坑里爬起来，鹿轻轻走回了树林。小男孩抱着小毯子，回到小木屋——今晚的动物园，一点也不可怕，只有一群半夜说梦话的好朋友。',
          '视频：zoo 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/zoo',
        ],
        bullets: [
          '发音避坑：zoo /ˈzu/ 中间的 /u/ 要拉长、嘴唇撮圆，像说“租”但更长；开头的 /z/ 是浊音，轻轻振动声带，不要读成清音的“苏”。',
          '延展 1 句日常英语：去动物园或看动物园图片时，可以对孩子说：“Let’s go to the zoo!”（我们去动物园吧！）',
        ],
      },
      {
        heading: '大结局：动物园大合唱（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '天亮了，小男孩回到小木屋，开始复盘今晚的案子：半夜里，月光下鬃毛抖了抖、轻轻吼了一声的大（停顿，等娃喊：Lion!），山羊圈里胡子一翘一翘、轻轻叫着的白（停顿，等娃喊：Goat!），池塘里扁扁嘴巴、尾巴一翘钻进水里的（停顿，等娃喊：Duck!），泥坑里肚皮朝天、呼噜呼噜打滚的粉红小（停顿，等娃喊：Pig!），草地上鹿角闪闪发光、踩出一串爱心脚印的（停顿，等娃喊：Deer!），还有大门上挂着大牌子、装着所有动物的（停顿，等娃喊：Zoo!）。',
          '原来动物园里根本没有半夜练嗓子的“坏蛋”——只有一群半夜说梦话的好朋友，和一个愿意陪它们过夜的小男孩。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '狮子抖抖小 lion，山羊翘翘小 goat；鸭子游游小 duck，小猪滚滚小 pig；鹿角闪闪小 deer，合唱轻轻小 zoo！',
        ],
        bullets: [
          '第 1 关：lion /ˈlaɪən/ 狮子——趴在石头上打盹、鬃毛在月光下抖了抖的狮子。',
          '第 2 关：goat /ˈɡoʊt/ 山羊——站在干草堆旁、胡子一翘一翘吃草的白山羊。',
          '第 3 关：duck /ˈdʌk/ 鸭子——浮在池塘上、尾巴一翘钻进水里的鸭子。',
          '第 4 关：pig /ˈpɪɡ/ 猪——躺在泥坑里、肚皮朝天呼噜呼噜打滚的粉红小猪。',
          '第 5 关：deer /ˈdɪr/ 鹿——鹿角在月光下闪闪发光、踩出一串爱心脚印的鹿。',
          '第 6 关：zoo /ˈzu/ 动物园——大门上挂着大牌子、装着所有动物的动物园。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要去海边过夜！退潮之后，沙滩上留下一串小小的、弯弯的脚印，是谁半夜在沙滩上散步？今晚的故事里又藏着哪 6 个英文词？',
          '今晚这 6 个词里，你家娃是学狮子抖鬃毛笑得最开心，还是最喜欢当小猪在泥坑里打滚？下期最想听什么主题（海边 / 太空），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标识：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词的 10 秒小视频都已上线——deer 有已确认公开的真实视频链接（见第 5 关，Instagram 与 TikTok）；lion、goat、duck、pig、zoo 的视频在各自的站内单词页播放（见各关链接），本页不使用未经核实的视频链接。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 duck 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“半夜游泳的鸭子到底在找什么？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '都有。deer 有已确认公开的 Instagram 与 TikTok 视频链接；lion、goat、duck、pig、zoo 的 10 秒小视频在各自的站内单词页播放，各关都给了链接。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/garden-nest-mystery', label: '花园里的鸟巢不见了' },
      { path: '/stories/kitchen-cookie-mystery', label: '凌晨小厨房的饼干失踪案' },
      { path: '/stories/seaside-overnight-footprints', label: '海边过夜，沙滩上的脚印是谁的？' },
      { path: '/stories/forest-overnight-shadow', label: '森林里过夜，半夜的影子是谁的？' },
      { path: '/stories', label: '英文故事' },
      { path: '/letters', label: '字母 A–Z 发音与例词' },
      { path: '/words', label: '单词总表' },
      { path: '/kids-learn-english', label: '小孩学英文入门指南' },
      { path: '/children-english-enlightenment', label: '儿童英语启蒙：0 基础从哪里开始' },
      { path: '/early-english', label: '幼儿英语与早教英语：2–3 岁与 4–6 岁' },
      { path: '/first-300-english-words', label: '儿童英文 300 词清单（按主题）' },
      { path: '/game', label: '免费儿童英文单词小游戏（2–6 岁）' },
    ],
    updatedLabel: '最后更新：2026 年 12 月 11 日',
  }
}

export function generateStaticParams() {
  return CHINESE_LOCALES.map((locale) => ({ locale }))
}

export async function generateMetadata({ params }: ZooOvernightRoarPageProps): Promise<Metadata> {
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

export default async function ZooOvernightRoarPage({ params }: ZooOvernightRoarPageProps) {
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
