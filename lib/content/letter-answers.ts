import type { Letter } from '@/lib/letters'

/**
 * Opening answers for each letter page. Each one is written for that letter only,
 * so the pages do not share a template paragraph.
 */
export const LETTER_ANSWERS: Record<Letter, { zh: string; en: string }> = {
  A: {
    en: 'The letter A is named /eɪ/, which sounds like “ay”. Its most common sound is the short /æ/, as in apple. Open your mouth wide and keep the tongue low. A also has the long /eɪ/ sound in words like cake, which matches its name. Good first example words are apple, ant and airplane.',
    zh: '字母 A 的字母名读作 /eɪ/，最常见的发音是短音 /æ/，例如 apple（苹果）。发音时嘴巴张大、舌头放低。在 cake（蛋糕）这类词里，A 读长音 /eɪ/，和字母名一样。入门可以先教 apple、ant（蚂蚁）和 airplane（飞机）这三个例词。',
  },
  B: {
    en: 'The letter B is named /biː/, “bee”, and it usually sounds /b/, as in ball. Both lips press together and then release, making a clear burst of sound. B is silent in a few words such as lamb and climb. Start with ball, bear and bus.',
    zh: '字母 B 的字母名读作 /biː/，发音通常是 /b/，例如 ball（球）。双唇先闭紧，再放开，形成一个清楚的爆破音。少数词里 B 不发音，例如 lamb（小羊）和 climb（攀爬）。入门可以先教 ball、bear（熊）和 bus（公交车）。',
  },
  C: {
    en: 'The letter C is named /siː/, “see”. Its most common sound is the hard /k/, as in cat. Before e, i or y it usually sounds soft, /s/, as in city and cent. Teach the hard sound first, then introduce the soft one once your child is comfortable. Example words are cat, cup and cake.',
    zh: '字母 C 的字母名读作 /siː/。最常见的发音是硬音 /k/，例如 cat（猫）。在 e、i、y 前面，C 通常读软音 /s/，例如 city（城市）和 cent（分）。建议先教硬音，孩子熟悉后再介绍软音。入门例词有 cat、cup（杯子）和 cake（蛋糕）。',
  },
  D: {
    en: 'The letter D is named /diː/, and it sounds /d/, as in dog. The tongue tip touches the ridge behind the top teeth, then releases quickly. The sound is clear and consistent, which makes D one of the easier consonants for young learners. Good example words are dog, duck and door.',
    zh: '字母 D 的字母名读作 /diː/，发音是 /d/，例如 dog（狗）。舌尖抵住上齿后方的齿龈，然后快速放开。D 的发音清楚、稳定，通常是孩子比较容易掌握的辅音。入门例词有 dog、duck（鸭子）和 door（门）。',
  },
  E: {
    en: 'The letter E is named /iː/, “ee”. Its most common short sound is /ɛ/, as in egg, where the mouth opens a little wider than for the name. E is often silent at the end of a word, as in make, where it lets the vowel before it say its name. Start with egg, elephant and elbow.',
    zh: '字母 E 的字母名读作 /iː/。最常见的是短音 /ɛ/，例如 egg（蛋）。发音时嘴巴比读字母名时张得略大。E 常在词尾不发音，例如 make（制作），它让前面的元音读出字母名的音。入门例词有 egg、elephant（大象）和 elbow（手肘）。',
  },
  F: {
    en: 'The letter F is named /ɛf/, and it sounds /f/, as in fish. The upper teeth rest on the lower lip while air passes through the gap. The voice does not buzz, so F is a useful partner to practice next to V. Good example words are fish, frog and fox.',
    zh: '字母 F 的字母名读作 /ɛf/，发音是 /f/，例如 fish（鱼）。上齿轻咬下唇，让气流从缝隙中吹出，声带不振动。F 和 V 的口型相同，可以放在一起比较。入门例词有 fish、frog（青蛙）和 fox（狐狸）。',
  },
  G: {
    en: 'The letter G is named /dʒiː/, “jee”. Its most common sound is the hard /g/, as in goat. Before e, i or y it often sounds soft, /dʒ/, as in giant and gym. Teach the hard sound first, because it appears in more early words. Example words are goat, grape and gift.',
    zh: '字母 G 的字母名读作 /dʒiː/。最常见的是硬音 /g/，例如 goat（山羊）。在 e、i、y 前面，G 常读软音 /dʒ/，例如 giant（巨人）和 gym（体育馆）。建议先教硬音，它出现在更多入门单词里。入门例词有 goat、grape（葡萄）和 gift（礼物）。',
  },
  H: {
    en: 'The letter H is named /eɪtʃ/, “aitch”. It sounds /h/, a soft breath, as in hat. H is silent in some words, such as hour and honest. Because /h/ is only a breath, children can practice it by breathing gently onto a mirror. Start with hat, horse and house.',
    zh: '字母 H 的字母名读作 /eɪtʃ/。发音是 /h/，像轻轻呼出的一口气，例如 hat（帽子）。少数词里 H 不发音，例如 hour（小时）和 honest（诚实）。练习时可以对着镜子轻轻哈气。入门例词有 hat、horse（马）和 house（房子）。',
  },
  I: {
    en: 'The letter I is named /aɪ/, which rhymes with “eye”. Its common short sound is /ɪ/, as in insect and ink. In words such as kite, it has the long /aɪ/ sound that matches its name. Teach the short sound first, because it appears in many simple early words.',
    zh: '字母 I 的字母名读作 /aɪ/，和 eye 同音。常见的是短音 /ɪ/，例如 insect（昆虫）和 ink（墨水）。在 kite（风筝）这类词里，I 读长音 /aɪ/，与字母名相同。建议先教短音，因为它出现在很多入门单词里。',
  },
  J: {
    en: 'The letter J is named /dʒeɪ/, and it sounds /dʒ/, as in jam. The sound is voiced, so the throat vibrates, and the tongue stays relaxed near the roof of the mouth. J has the same sound as the soft G, so practice them together. Example words are jam, jet and juice.',
    zh: '字母 J 的字母名读作 /dʒeɪ/，发音是 /dʒ/，例如 jam（果酱）。这是有声的音，喉咙会振动，舌面放松地靠近上颚。J 的发音和软音 G 相同，可以一起练习。入门例词有 jam、jet（喷气式飞机）和 juice（果汁）。',
  },
  K: {
    en: 'The letter K is named /keɪ/, “kay”, and it sounds /k/, as in kite. It is the same sound as the hard C. K is silent before n in words such as knife and know. Pairing K with C helps children see that one sound can have more than one spelling. Example words are kite, key and kangaroo.',
    zh: '字母 K 的字母名读作 /keɪ/，发音是 /k/，例如 kite（风筝）。它与硬音 C 的发音相同。在 n 前面，K 不发音，例如 knife（刀）和 know（知道）。把 K 和 C 放在一起学，可以让孩子知道同一个音可以有不同的拼写。入门例词有 kite、key（钥匙）和 kangaroo（袋鼠）。',
  },
  L: {
    en: 'The letter L is named /ɛl/, “el”, and it sounds /l/, as in lion. The tongue tip touches the ridge behind the top teeth while air flows around both sides. L appears in many early words, such as leaf and lamp, so it is worth mastering early. Example words are lion, leaf and lamp.',
    zh: '字母 L 的字母名读作 /ɛl/，发音是 /l/，例如 lion（狮子）。舌尖抵住上齿后方的齿龈，气流从舌两侧流出。L 出现在很多入门单词里，例如 leaf（叶子）和 lamp（台灯），所以值得早点掌握。入门例词有 lion、leaf 和 lamp。',
  },
  M: {
    en: 'The letter M is named /ɛm/, “em”, and it sounds /m/, as in moon. The lips close and the sound hums through the nose. Children can place a hand on the nose or throat to feel the hum, which makes M easy to check. Good example words are moon, milk and mouse.',
    zh: '字母 M 的字母名读作 /ɛm/，发音是 /m/，例如 moon（月亮）。双唇闭合，声音从鼻腔发出。孩子可以把手放在鼻子或喉咙上，感受声音的振动，所以 M 很容易自己检查。入门例词有 moon、milk（牛奶）和 mouse（老鼠）。',
  },
  N: {
    en: 'The letter N is named /ɛn/, “en”, and it sounds /n/, as in nest. It is close to M, but the tongue tip touches the ridge behind the top teeth. Children often mix up N and M at first, so compare them side by side. Example words are nest, nose and net.',
    zh: '字母 N 的字母名读作 /ɛn/，发音是 /n/，例如 nest（鸟巢）。它和 M 很接近，但舌尖要抵住上齿后方的齿龈。孩子刚开始常把 N 和 M 混淆，可以放在一起比较。入门例词有 nest、nose（鼻子）和 net（网）。',
  },
  O: {
    en: 'The letter O is named /oʊ/, “oh”. In American English its common short sound is /ɑ/, as in octopus, while the long sound /oʊ/ appears in words like go and rope. O has several sounds, so it helps to teach one at a time. Example words are octopus, olive and otter.',
    zh: '字母 O 的字母名读作 /oʊ/，接近中文的“哦”。在美式英语中，常见的短音是 /ɑ/，例如 octopus（章鱼）；长音 /oʊ/ 则出现在 go（去）和 rope（绳子）等词中。O 的读音比较多，建议一次只教一种。入门例词有 octopus、olive（橄榄）和 otter（水獭）。',
  },
  P: {
    en: 'The letter P is named /piː/, “pee”, and it sounds /p/, as in pig. The lips press together and release a short puff of air. P is the voiceless partner of B. Children can feel the air by holding a tissue in front of the mouth. Example words are pig, pen and pizza.',
    zh: '字母 P 的字母名读作 /piː/，发音是 /p/，例如 pig（猪）。双唇闭合后放开，带出一股短促的气流。P 是 B 的清音版本，可以让孩子把纸巾放在嘴前，感受气流。入门例词有 pig、pen（笔）和 pizza（披萨）。',
  },
  Q: {
    en: 'The letter Q is named /kjuː/, “kyoo”, and it almost always appears with U. Together, QU usually sounds /kw/, as in queen. Q is rarely used alone at the start of English words, so teach QU as one unit. Example words are queen, quilt and quick.',
    zh: '字母 Q 的字母名读作 /kjuː/。在英语中，Q 几乎总是和 U 一起出现，组合 QU 通常读作 /kw/，例如 queen（女王）。Q 很少单独出现在词首，所以把 QU 当作一个整体来教更自然。入门例词有 queen、quilt（被子）和 quick（快的）。',
  },
  R: {
    en: 'The letter R is named /ɑːr/, and it sounds /r/, as in rabbit. The tongue does not touch the roof of the mouth, and it is pulled back slightly. R takes practice for many learners, so keep the sound relaxed rather than forced. Example words are rabbit, red and rainbow.',
    zh: '字母 R 的字母名读作 /ɑːr/，发音是 /r/，例如 rabbit（兔子）。舌尖不接触上颚，舌身稍微后缩，声音要放松。对很多学习者来说，R 需要多练习。入门例词有 rabbit、red（红色）和 rainbow（彩虹）。',
  },
  S: {
    en: 'The letter S is named /ɛs/, “ess”, and it usually sounds /s/, as in sun. The tongue tip sits close to the top teeth and air hisses out softly. S can also sound like /z/, as in is and dogs, which is the voiced version. Start with sun, sock and star, and introduce /z/ later.',
    zh: '字母 S 的字母名读作 /ɛs/，通常发音是 /s/，例如 sun（太阳）。舌尖靠近上齿，气流轻轻嘶出。S 有时读作 /z/，例如 is 和 dogs，这是有声的版本。入门先教 sun、sock（袜子）和 star（星星），之后再介绍 /z/。',
  },
  T: {
    en: 'The letter T is named /tiː/, “tee”, and it sounds /t/, as in turtle. The tongue tip touches the ridge behind the top teeth and releases a short puff of air. T is the voiceless partner of D, so the mouth position is the same. Example words are turtle, tiger and table.',
    zh: '字母 T 的字母名读作 /tiː/，发音是 /t/，例如 turtle（乌龟）。舌尖抵住上齿后方的齿龈，然后放开，带出一股短促的气流。T 是 D 的清音版本，口型相同。入门例词有 turtle、tiger（老虎）和 table（桌子）。',
  },
  U: {
    en: 'The letter U is named /juː/, “you”. Its most common short sound is /ʌ/, as in umbrella, which is short and relaxed. The long sound /juː/ appears in words such as cube and unicorn. Teach the short sound first, because it is the common one in early words. Example words are umbrella, up and under.',
    zh: '字母 U 的字母名读作 /juː/，和 you 同音。最常见的是短音 /ʌ/，例如 umbrella（雨伞），发音短促放松。长音 /juː/ 则出现在 cube（立方体）和 unicorn（独角兽）等词中。建议先教短音，因为它是入门单词里的常见读音。入门例词有 umbrella、up（向上）和 under（在下面）。',
  },
  V: {
    en: 'The letter V is named /viː/, “vee”, and it sounds /v/, as in van. The lips and teeth take the same position as for F, but the voice buzzes. V is the voiced partner of F, so practice them together. Example words are van, vest and violin.',
    zh: '字母 V 的字母名读作 /viː/，发音是 /v/，例如 van（货车）。上齿轻咬下唇的口型和 F 相同，但声带要振动。V 是 F 的有声版本，可以一起练习。入门例词有 van、vest（背心）和 violin（小提琴）。',
  },
  W: {
    en: 'The letter W is named /ˈdʌbəljuː/, often said as “double-you”, and it sounds /w/, as in water. The lips round, then open quickly into the vowel that follows. W is silent in a few words, such as write and wrist. Start with water, watch and wolf.',
    zh: '字母 W 的字母名读作 /ˈdʌbəljuː/，常念作 double-you。发音是 /w/，例如 water（水）。双唇收圆，然后快速打开，接上后面的元音。少数词里 W 不发音，例如 write（写）和 wrist（手腕）。入门例词有 water、watch（手表）和 wolf（狼）。',
  },
  X: {
    en: 'The letter X is named /ɛks/, and it usually sounds /ks/, as in box and fox. It is most common in the middle or at the end of words. At the start of a few words, such as xylophone, X sounds like /z/. Teach /ks/ first, and mention the rarer sounds later. Example words are box, fox and six.',
    zh: '字母 X 的字母名读作 /ɛks/。在词中或词尾，X 通常读作 /ks/，例如 box（盒子）和 fox（狐狸）。在少数词首，例如 xylophone（木琴），X 读作 /z/。建议先教 /ks/，较少见的读音之后再提。入门例词有 box、fox 和 six（六）。',
  },
  Y: {
    en: 'The letter Y is named /waɪ/, which sounds like “why”. At the start of a word it is a consonant that sounds /j/, as in yellow. At the end of a word it often works as a vowel, as in my and happy. Teach the consonant sound first. Example words are yellow, yogurt and yo-yo.',
    zh: '字母 Y 的字母名读作 /waɪ/，和 why 同音。位于词首时，Y 是辅音，读作 /j/，例如 yellow（黄色）。位于词尾时，Y 常作元音，例如 my（我的）和 happy（快乐的）。建议先教作辅音的 /j/。入门例词有 yellow、yogurt（酸奶）和 yo-yo（悠悠球）。',
  },
  Z: {
    en: 'The letter Z is named /ziː/, “zee”, in American English, and “zed” in British English. It sounds /z/, as in zebra. Z is the voiced partner of S, so the mouth looks the same but the voice buzzes. Example words are zebra, zoo and zero.',
    zh: '字母 Z 的字母名在美式英语中读作 /ziː/，在英式英语中读作 zed。发音是 /z/，例如 zebra（斑马）。它是 S 的有声版本，口型相同，但声带会振动。入门例词有 zebra、zoo（动物园）和 zero（零）。',
  },
}
