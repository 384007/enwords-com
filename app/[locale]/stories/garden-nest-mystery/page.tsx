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

type GardenNestMysteryPageProps = {
  params: Promise<{ locale: string }>
}

const PAGE_PATH = '/stories/garden-nest-mystery'
const DATE_PUBLISHED = '2026-12-11'

/** Simplified Chinese source; zh-hant is converted via localizeBedtimeStory. */
function guideContent(): GuideContent {
  return {
    meta: {
      title: '3–6岁小孩学英语：花园里的鸟巢不见了！睡前1个推理故事，笑着记住6个英文词',
      description:
        '3–6 岁小孩学英语睡前推理故事：花园里的鸟巢不见了！家长照着念 12–15 分钟，孩子一边破案一边记住 nest、note、web、fox、acorn、bag 6 个英文词。',
    },
    breadcrumbName: '花园里的鸟巢不见了',
    eyebrow: '英文故事 · 亲子共读',
    h1: '3–6岁小孩学英语：花园里的鸟巢不见了！睡前1个推理故事，笑着记住6个英文词',
    summary:
      '简短回答：这是一篇给家长照着念的睡前推理故事，3–6 岁孩子一边破案一边记住 6 个英文词：nest、note、web、fox、acorn、bag。一口气讲完约 12–15 分钟；孩子偏小可以分两个晚上讲，每晚 3 关。故事是虚构的亲子共读文本，由人工智能辅助生成、经人工整理后发布。',
    sections: [
      {
        heading: '怎么读这篇故事最省力',
        paragraphs: [
          '每次拿单词卡教 3–6 岁孩子学英语，是不是经常一分钟就破功？你指着卡片念十遍，娃扭头跑去玩积木；好不容易安静坐下来，听两句又开始打哈欠。其实不是孩子记不住英文，而是脱离了故事和画面的“干背”，大人都觉得无聊，何况还没识字的学龄前小孩。今晚换个玩法——不用备课、不用翻译，你只需要照着这篇互动推理故事念。',
        ],
        bullets: [
          '怎么读：故事正文直接照着念给孩子听；每关后面的“发音避坑”和“延展 1 句日常英语”是给大人看的小提示。',
          '时间怎么安排：全文共 6 个闯关单词，一口气讲完约 12–15 分钟；如果孩子年龄偏小（3–4 岁），建议分 2 个晚上讲——今晚闯前 3 关，明晚接着查后 3 关，悬念留到明天更好玩。',
          '今晚要查清的 6 个线索词：nest（鸟巢）、note（音符）、web（蜘蛛网）、fox（狐狸）、acorn（橡子）、bag（包）。',
          '读完别急着合上：文末有 6 词睡前复习卡和 3 句顺口溜，第二天吃早饭、去幼儿园路上或睡前 1 分钟就能复习。',
        ],
      },
      {
        heading: '案发开场：清晨花园的神秘事件',
        paragraphs: [
          '嘘——快把耳朵贴过来！今天早上，阳光刚刚照进大花园，一件奇怪的事情发生了。大树底下，“啪嗒”一声掉下来一个圆圆的、毛茸茸的东西。树枝全散了，两只小鸟急得在低矮的树枝上“啾啾啾”直转圈——它们的家不见了！是谁把小鸟的家弄掉的？是大风，还是花园里藏着一个调皮鬼？穿背带裤的小男孩戴上侦探帽，蹲到树下，准备顺着线索一个个查清楚。宝贝，你愿意当他的小助手，一起破案、帮小鸟找回新家吗？',
        ],
      },
      {
        heading: '第 1 关 / 共 6 关：大树下的案发现场 —— nest /nest/ 鸟巢',
        paragraphs: [
          '小男孩走近大树底下，蹲下来仔细看。草地上躺着一堆细细的小树枝，原本圆滚滚的鸟窝，现在摔得东倒西歪。“The nest fell down, and the baby birds lost their home.”鸟巢掉下来了，小鸟宝宝们弄丢了自己的家。',
          '小男孩没有慌，也没有急着乱跑。他伸出两只小手，一根、两根、三根，先把散落在地上的小树枝轻轻拢到一起。线索找到了！我们一起喊出小侦探口诀——“小侦探，放大镜，咔嚓咔嚓找线索——N! N! Nest! /nest/ 鸟巢！”',
          '来，伸出你的两只小手，跟爸爸/妈妈一起演一遍！先弯腰“捡树枝”——一根、两根、三根！再把两只手掌合拢，弯成一个圆圆的小碗，举到头顶放好——大声说：Nest! /nest/ 鸟巢！',
          '可是，小男孩检查完树枝，眉头皱了起来。这根断掉的树枝边缘平平整整，不像被咬断的，更像是夜里被什么撞松、又被风吹落的。就在这时，花丛深处忽然飘来一阵叮叮咚咚的歌声！花园里一个人也没有，是谁在唱歌？小男孩轻手轻脚走过去，居然看见草地上立着一个木头架子——上面的一张白纸，竟然自己动了起来！',
          '视频：nest 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/nest',
        ],
        bullets: [
          '发音避坑：nest /nest/ 结尾的 /st/ 两个辅音要轻巧带过，千万不要读成中文的“耐斯特”，结尾不能多拖出一个“特（te）”的元音。',
          '延展 1 句日常英语：平时去公园看到树枝或鸟窝，可以指着树说：“Look! A bird\'s nest!”（快看！一个鸟巢！）',
        ],
      },
      {
        heading: '第 2 关 / 共 6 关：会跳舞的神秘证人 —— note /nəʊt/ 音符',
        paragraphs: [
          '小男孩屏住呼吸，慢慢靠近那个木头乐谱架。架子上放着一张洁白的纸，纸上只印着孤零零的一个黑色小蝌蚪。“嗖”的一下！那个小黑点居然从纸上蹦了出来！它没有逃跑，而是在半空中转着圈儿跳起舞来，一边跳，一边唱出好听的音调。小男孩赶紧伸出小手想去抓它——差一点点！调皮的小家伙一转身，“嗖”地躲到了一朵大向日葵后面，探出半个小脑袋，还在偷偷唱歌呢！',
          '小男孩真聪明，他没有追着它乱跑，而是站在原地，张开双臂转了一个大圈！神奇的事情发生了——那个爱跳舞的小家伙居然飞了回来，围着小男孩一起转起了圈圈！准备好了吗？小侦探口诀来啦——“小侦探，放大镜，咔嚓咔嚓找线索——N! N! Note! /nəʊt/ 音符！”',
          '来，如果还没盖被子，我们站起来转一个小圈（如果已经躺下了，就在被窝里摇晃两只小手转圈圈）！一边转，一边学着唱出高高低低的声音：“啦啦啦——Note! /nəʊt/ 音符！”',
          '小男孩一边转圈，一边小声问音符：“你刚刚站在高高的向日葵后面，有没有看见是谁碰掉了鸟巢？”跳舞的音符没有说话，它轻轻往旁边飘了几步，停在了两朵高高的向日葵中间。清晨的阳光正好斜斜地照过来——两朵向日葵之间，突然亮起了一张银白色的东西，上面挂满了亮晶晶的小灯泡！小男孩凑近一看，倒吸了一口凉气：那上面，居然挂着一缕橘红色的毛！',
          '视频：note 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/note',
        ],
        bullets: [
          '发音避坑：note /nəʊt/ 中间的双元音 /əʊ/ 要有嘴型滑动，从自然放松滑到圆唇（像轻轻说“欧”），不要发成扁扁的“诺特”，结尾的 /t/ 同样轻轻吐气即可。',
          '延展 1 句日常英语：家里放儿歌或听到琴声时，可以对孩子说：“Listen to that cute note!”（听听那个可爱的音符！）',
        ],
      },
      {
        heading: '第 3 关 / 共 6 关：挂满小灯泡的银色线索 —— web /web/ 蜘蛛网',
        paragraphs: [
          '两朵大向日葵之间，横着一张薄如蝉翼的银白色大网。那是勤劳的小蜘蛛趁着清晨织出来的。一根丝，两根丝，一百根细细的银丝交织在一起，接住了早上第一缕阳光。网上的每一颗小露珠，都亮晶晶的，就像挂满了无数盏迷你小灯笼！“One thread is just a thread. A hundred threads, and morning light has somewhere to land.”',
          '如果打算分 2 个晚上讲完，讲完这一关的微悬念就是最佳“下集预告”断点！你可以对孩子说：“橘红色的毛到底是谁的？明天晚上我们接着抓‘神秘嫌疑人’！”如果孩子精神还很好，就趁热继续闯第 4 关。小侦探，举起我们的放大镜，喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——W! W! Web! /web/ 蜘蛛网！”',
          '把你的一只手变成“小蜘蛛”，五根手指像蜘蛛脚一样张开！“小蜘蛛”要从你的膝盖爬到肩膀上织网啦——滴答滴答，一边爬一边念：“Web! /web/ 蜘蛛网！”',
          '小男孩轻轻捏起蜘蛛网边缘那撮橘红色的软毛，心里一跳：这毛又蓬松又柔软，绝不是小鸟的羽毛！他顺着小路往前看，花园栅栏外面就是一片秋意浓浓的小树林，满地都是火红的枫叶。“沙沙……沙沙……”前方那堆厚厚的红枫叶，突然自己抖了一下！里面藏着一个橘红色的毛尾巴——难道，它就是弄掉鸟巢的“嫌疑人”吗？',
          '视频：web 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/web',
        ],
        bullets: [
          '发音避坑：web /web/ 开头 /w/ 要先把嘴唇撅圆像吹口哨再张开发音，千万别用上门牙咬下嘴唇发成 /v/；中间的 /e/ 开口小而短促，类似“哎”但更干脆。',
          '延展 1 句日常英语：在户外或阳台角落看到蜘蛛网时，可以顺口教一句：“Wow, look at that shiny web!”（哇，看那张闪亮的蜘蛛网！）',
        ],
      },
      {
        heading: '第 4 关 / 共 6 关：躲在红叶堆里的“嫌疑人” —— fox /fɒks/ 狐狸',
        paragraphs: [
          '阳光暖暖地照着花园边的小树林，地上铺满了厚厚一层红枫叶。小男孩蹑手蹑脚地躲到一棵大树干后面，只探出半个小脑袋偷看。“沙沙……沙沙……”红叶堆又动了一下！小男孩闭上眼睛，竖起耳朵仔细听——越来越近了，声音就在前面！“Boo!（哇——吓你一跳！）”一只圆溜溜、橘红色的小家伙猛地从红枫叶堆里跳了出来，抖落了一身红叶子！小男孩先是吓了一跳，接着“哈哈哈哈”笑弯了腰，小家伙也跟着摇起了它那条又大又蓬松的毛尾巴！',
          '喊出 “Boo!” 的那一刻，记得配合用手遮住自己的脸再突然张开（躲猫猫动作），3–6 岁的孩子听到这一段几乎都会笑出声，故事气氛瞬间从紧张变得温暖。小侦探，我们找到橘红色软毛的主人啦！快喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——F! F! Fox! /fɒks/ 狐狸！”',
          '快用两只手（或者小被子）把眼睛捂起来，数到三，我们一起学小狐狸蹦出来！“一、二、三——Boo! Fox! /fɒks/ 狐狸！”',
          '小男孩坐在空心老树干上，摸了摸身旁小狐狸的脑袋，认真地问：“小狐狸，蜘蛛网上有你的毛，今天早上的鸟巢，是你不小心碰掉的吗？”小狐狸急得连忙摇摇头，尾巴上的红枫叶都晃掉了。它没有逃走，反而用湿润的小鼻子轻轻顶了顶小男孩的手背，转身往花园最安静的一个小草坪角落跑去。草坪绿油油的，一片大绿叶上还兜着一颗晶莹的晨雨。草叶旁边蹲着一只口渴得直张嘴的小麻雀——而在小麻雀脚边，滚着一颗像迷你小茶杯一样的圆果子！小狐狸为什么要带小男孩来找这只小麻雀？难道它亲眼看见了鸟巢掉下来的真相？',
          '视频：fox 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/fox',
        ],
        bullets: [
          '发音避坑：fox /fɒks/ 开头 /f/ 是上齿轻咬下嘴唇吹气，不要读成汉语拼音的 f 带出韵母；结尾的 x 发 /ks/ 两个连贯清音（类似轻声的“克丝”），不要吞掉结尾的 /s/。',
          '延展 1 句日常英语：和孩子玩躲猫猫时，可以直接用上这句：“Peek-a-boo, little fox!”（躲猫猫，小狐狸！）',
        ],
      },
      {
        heading: '第 5 关 / 共 6 关：能当小茶杯的证人礼物 —— acorn /ˈeɪkɔːn/ 橡子',
        paragraphs: [
          '花园的角落里，有一小片软绵绵的绿草地。草是绿的，叶子也是绿的，一片大绿叶像个小勺子，稳稳兜着清晨落下的雨水。小麻雀飞了一整早，嗓子干干的，怎么也喝不到叶子上的水，只能“啾、啾”地小声叫。小男孩赶紧蹲在草地上，捡起一颗圆滚滚、戴着小帽子的小果子。“啵！”它头顶上的小帽子居然掉了下来！小男孩把小帽子翻过来一看——里面空空的，刚好变成了一个超级迷你的小茶杯！他小心翼翼地倾斜大绿叶，“滴答”，一颗清亮亮的雨水，刚好滚进了小茶杯里。',
          '这是全篇最温柔的一关。念到小麻雀喝水时，可以学两声夸张的吞咽声“咕咚、咕咚（glug, glug）”，孩子通常会跟着模仿喝水。小男孩捧着迷你小茶杯，轻轻递到小麻雀嘴边。“Glug, glug!（咕咚、咕咚！）”小麻雀痛痛快快喝了个饱，精神抖擞地跳回绿叶上，亮开嗓子唱起歌来！小侦探，这个能变出小茶杯的神奇果子叫什么名字？口诀喊起来——“小侦探，放大镜，咔嚓咔嚓找线索——A! A! Acorn! /ˈeɪkɔːn/ 橡子！”',
          '现在把你的一只手握成空心小拳头，假装它就是那个迷你小橡子杯！另一只手假装绿叶，往里“滴答”倒一滴雨水，然后举起来假装小麻雀喝水：“Glug, glug! Acorn! /ˈeɪkɔːn/ 橡子！”',
          '视频：acorn 的 10 秒真实小视频已经上线，看看小麻雀是怎么“咕咚咕咚”喝水的——YouTube：https://youtube.com/shorts/w23V1mI6_fU ；Instagram：https://www.instagram.com/p/DgnfPzZP1DW/',
          '喝完水的小麻雀终于有了力气，叽叽喳喳把早晨的真相全讲了出来！原来，昨晚刮了一阵调皮的大风，把本就松动的枯树枝吹断了，鸟巢这才摔了下来。小狐狸根本不是坏蛋！它路过向日葵蹭到蜘蛛网，其实是听说鸟巢掉了，特意跑来捡软绵绵的红枫叶，想帮小鸟重新铺暖和的窝！误会解开了！可是新的难题来了——小男孩和小狐狸要把红叶、小石头和漂亮的花朵都带回大树下修鸟巢，两只手根本拿不下呀！小男孩回头一瞧，阳光照耀的草地上，正静静躺着一个扁扁的、黄色的神秘小东西，好像正在等着他们装宝贝……',
        ],
        bullets: [
          '发音避坑：很多家长教完 apple 后，习惯把所有 A 开头都读成 /æ/。但 acorn /ˈeɪkɔːn/ 开头的 A 发的是字母本身的名字音 /eɪ/，重音在前面（读作 AY-korn），不要读成“阿康”。',
          '延展 1 句日常英语：平时提醒孩子喝水，可以借着故事笑着说：“Time to drink, little sparrow! Glug, glug!”（该喝水啦，小麻雀！咕咚咕咚！）',
        ],
      },
      {
        heading: '第 6 关 / 共 6 关：鼓鼓囊囊的神秘百宝箱 —— bag /bæɡ/ 包',
        paragraphs: [
          '花园里的太阳暖洋洋的，风也停了下来。草地上摆着三样准备用来修补和装饰新家的宝贝：一片软乎乎的红枫叶（小狐狸选的，给小鸟当小被子）；一颗光溜溜的灰石头（用来压稳树下的松土）；还有一朵亮晶晶的小黄花（插在鸟巢边当门牌！）。小男孩蹲下身，打开草地上那个小小的黄色布口袋。现在它还是空空的、扁扁的，安静地等着呢。他先把红枫叶放进去——口袋“沙沙”地轻响了一声。接着把光滑的灰石头放进去——口袋沉甸甸地重了一点儿。最后把小黄花放进去——哇！小黄口袋一下子鼓了起来，圆滚滚、满满当当的！',
          '最后一个线索词集齐啦！用今天最响亮的声音喊出口诀——“小侦探，放大镜，咔嚓咔嚓找线索——B! B! Bag! /bæɡ/ 包！”',
          '把你的小肚子（或者两只手围成的圆圈）当成黄色小布包！假装把红叶放进去——“沙沙”；把石头放进去——“咚”；把黄花放进去——吸一大口气把小肚子鼓起来，大声喊：“Bag! /bæɡ/ 包！”',
          '黄色小布包系好了，小狐狸也用嘴衔起一捆干净的细树枝。太阳马上要落山了，两只小鸟宝宝还冷飕飕地等在树枝上呢——小男孩背着鼓鼓的小黄包，和小狐狸一起冲回大树底下。他们来得及在天黑前，把温暖的新家搭好吗？',
          '视频：bag 的 10 秒小视频已上线，在它的单词页可以直接看：https://enwords.com/zh/words/bag',
        ],
        bullets: [
          '发音避坑：bag /bæɡ/ 中间的 /æ/ 嘴型要上下张大（能塞进两根手指的高度），千万别发窄了变成 beg（祈求）；结尾 /ɡ/ 轻声收尾，不要拖出“格”字。',
          '延展 1 句日常英语：出门收拾玩具或背书包时，随时可以练这句：“Put it in your bag!”（把它放进你的包里！）',
        ],
      },
      {
        heading: '大结局：花园大团圆（6 词抢答复盘）',
        paragraphs: [
          '大结局里把刚才学过的 6 个英文单词留了“填空”。请放慢语速，念到括号前停顿 2 秒，让孩子大声抢答出来！答对了就给一个大大的击掌。',
          '小男孩和小狐狸跑回大树下。小男孩背着装满宝贝的黄色小（停顿，等娃喊：Bag!），抱起细树枝，小心翼翼爬上结实的树杈。一根树枝，两根树枝，十根树枝——“Twig by twig, the nest is home again.”眨眼间，一个比原来还要结实的圆圆小（停顿，等娃喊：Nest!）又回到树上啦！他们把软绵绵的红枫叶铺进里面当被子，又插上小黄花。两只小鸟宝宝欢呼着飞回新家，舒服地蜷成一团。',
          '微风轻轻吹过，花园里所有的好朋友都来庆祝啦：毛茸茸的橘色小（停顿，等娃喊：Fox!）摇着大尾巴，不再被大家误会；喝饱了雨水的小麻雀，把用（停顿，等娃喊：Acorn!）小帽子做成的茶杯珍藏在树叶旁；两朵向日葵中间，挂满露珠的银色（停顿，等娃喊：Web!）在晚霞里闪着金光；而那颗爱跳舞的小（停顿，等娃喊：Note!），正围着大树转圈唱歌，唱着一首温柔的晚安曲。原来花园里根本没有坏蛋——只有一阵爱恶作剧的风，和一群愿意互相帮忙的好朋友。宝贝，今晚的小侦探任务圆满完成！晚安啦，明天见！',
        ],
      },
      {
        heading: '6 词睡前复习卡',
        paragraphs: [
          '第二天吃早饭、去幼儿园路上或睡前 1 分钟，拿出这张表随便挑 2 个词，让孩子回忆昨晚的画面和动作，不需要背拼写，能脱口而出声音就非常棒。',
          '小鸟住进圆 nest，空中飞舞小 note；露珠点亮银 web，红叶藏着小 fox；拔开小帽变 acorn，装进黄色小 bag！',
        ],
        bullets: [
          '第 1 关：nest /nest/ 鸟巢——大树下摔散、又一根根搭好的小鸟的家。',
          '第 2 关：note /nəʊt/ 音符——躲在向日葵后面、和小男孩一起转圈跳舞。',
          '第 3 关：web /web/ 蜘蛛网——两朵向日葵之间，挂满露珠像小灯笼。',
          '第 4 关：fox /fɒks/ 狐狸——躲在红枫叶里喊“Boo!”的橘色毛尾巴好朋友。',
          '第 5 关：acorn /ˈeɪkɔːn/ 橡子——“啵”拔掉小帽子，变成给小麻雀喝水的小茶杯。',
          '第 6 关：bag /bæɡ/ 包——装满红叶、灰石头和黄花的圆鼓鼓小黄布包。',
        ],
      },
      {
        heading: '下期故事预告',
        paragraphs: [
          '下一次探险，小男孩要走进凌晨的神秘小厨房！饼干罐盖子自己打开了，桌上留下一串白白的小脚印，是谁半夜偷吃了小点心？',
          '今晚这 6 个词里，你家娃是对小狐狸喊“Boo!”笑得最开心，还是最喜欢用 acorn 当迷你茶杯？下期最想听什么主题（厨房 / 动物园 / 海边），欢迎留言告诉我们。想看更多 A–Z 字母、每个词 10 秒的免费少儿英文发音短视频，可以直接到 enwords.com 随时给孩子看，免注册、无广告打扰。',
        ],
      },
      {
        heading: '关于这篇故事',
        paragraphs: [
          '内容标识：本篇故事由人工智能辅助生成，内容经人工整理后发布。故事为虚构的亲子共读文本，不是真实经历，请不要当成真实事件。',
          '视频说明：故事中 6 个词（nest、note、web、fox、acorn、bag）都有本站单词页，各关卡与文末都链到对应单词页，可直接看 10 秒发音短视频、听发音并玩单词小游戏。',
        ],
      },
    ],
    faqHeading: '常见问题',
    faq: [
      {
        question: '这篇故事适合几岁的孩子？',
        answer:
          '适合 3–6 岁。一口气讲完约 12–15 分钟；3–4 岁的孩子建议分两个晚上讲，每晚 3 关，讲完第 3 关 web 就是一个自然的断点。',
      },
      {
        question: '一次讲不完怎么办？',
        answer:
          '讲到第 3 关就可以停下，留一个悬念——“橘红色的毛到底是谁的？”第二天晚上接着从第 4 关开始讲，孩子会记得更牢。',
      },
      {
        question: '故事里的词都有视频吗？',
        answer:
          '有。nest、note、web、fox、acorn、bag 六个词在本站单词页都有可直接播放的发音视频（站内播放，不依赖外部平台链接）；点故事页的单词链接即可打开对应单词页观看。',
      },
      {
        question: '故事是真实经历吗？',
        answer:
          '不是。这是一篇虚构的亲子共读故事，由人工智能辅助生成、经人工整理，目的是让孩子在故事里记住 6 个英文词。',
      },
    ],
    relatedHeading: '继续阅读',
    related: [
      { path: '/stories/kitchen-cookie-mystery', label: '凌晨小厨房的饼干失踪案' },
      { path: '/stories/zoo-overnight-roar', label: '动物园过夜，半夜里的吼叫是谁？' },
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

export async function generateMetadata({ params }: GardenNestMysteryPageProps): Promise<Metadata> {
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

export default async function GardenNestMysteryPage({ params }: GardenNestMysteryPageProps) {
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
