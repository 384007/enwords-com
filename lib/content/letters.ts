import type { Locale } from '@/lib/i18n/config'
import { toTraditional } from '@/lib/i18n/traditional'
import { LETTER_ANSWERS } from '@/lib/content/letter-answers'
import type { Letter } from '@/lib/letters'

type ExampleWord = { word: string; zh: string; en: string }

type LetterEntry = {
  name: string
  sound: string
  examples: ExampleWord[]
  tip: { zh: string; en: string }
}

const LETTER_ENTRIES: Record<Letter, LetterEntry> = {
  A: {
    name: '/eɪ/',
    sound: '/æ/',
    examples: [
      { word: 'apple', zh: '苹果', en: 'a round fruit, often red or green' },
      { word: 'ant', zh: '蚂蚁', en: 'a tiny insect that lives in groups' },
      { word: 'airplane', zh: '飞机', en: 'a vehicle that flies in the sky' },
    ],
    tip: {
      zh: '字母名读 /eɪ/，常见发音是 /æ/，嘴巴张大、舌头放低。先教 apple 里的声音，再教字母名。',
      en: 'The name is /eɪ/, but the common sound is the short /æ/ in apple. Open the mouth wide and keep the tongue low.',
    },
  },
  B: {
    name: '/biː/',
    sound: '/b/',
    examples: [
      { word: 'ball', zh: '球', en: 'a round toy you bounce or throw' },
      { word: 'bear', zh: '熊', en: 'a large furry animal' },
      { word: 'bus', zh: '公交车', en: 'a big vehicle that carries many passengers' },
    ],
    tip: {
      zh: '/b/ 是双唇爆破音：先闭紧嘴唇，再放开。不要在后面加一个元音，读成“布”。',
      en: 'For /b/, press the lips together and release. Do not add a vowel after it.',
    },
  },
  C: {
    name: '/siː/',
    sound: '/k/',
    examples: [
      { word: 'cat', zh: '猫', en: 'a small pet that says meow' },
      { word: 'cup', zh: '杯子', en: 'something you drink from' },
      { word: 'cake', zh: '蛋糕', en: 'a sweet food often eaten at parties' },
    ],
    tip: {
      zh: 'C 常读 /k/（cat），在 city、cent 中读 /s/。先教 /k/，遇到例外再逐步扩展。',
      en: 'C usually sounds like /k/ in cat, but it sounds like /s/ in city. Teach /k/ first and introduce the exception later.',
    },
  },
  D: {
    name: '/diː/',
    sound: '/d/',
    examples: [
      { word: 'dog', zh: '狗', en: 'a friendly pet that barks' },
      { word: 'duck', zh: '鸭子', en: 'a bird that swims on water' },
      { word: 'door', zh: '门', en: 'what you open to enter a room' },
    ],
    tip: {
      zh: '/d/ 是舌尖抵住上齿龈后快速放开的清晰短音，声带轻微振动，不要拖长。',
      en: 'For /d/, touch the tongue tip to the ridge behind the top teeth and release quickly.',
    },
  },
  E: {
    name: '/iː/',
    sound: '/ɛ/',
    examples: [
      { word: 'egg', zh: '蛋', en: 'an oval food laid by birds' },
      { word: 'elephant', zh: '大象', en: 'a very large animal with a trunk' },
      { word: 'elbow', zh: '手肘', en: 'the joint in the middle of your arm' },
    ],
    tip: {
      zh: 'E 的字母名很长，常见发音 /ɛ/ 短而张口，如 egg。先练习短音，让孩子听出和字母名的区别。',
      en: 'The name is long, but the common sound /ɛ/ is short and open, as in egg. Practice the short sound first.',
    },
  },
  F: {
    name: '/ɛf/',
    sound: '/f/',
    examples: [
      { word: 'fish', zh: '鱼', en: 'an animal that lives in water' },
      { word: 'frog', zh: '青蛙', en: 'a small animal that jumps' },
      { word: 'fox', zh: '狐狸', en: 'a wild animal with a bushy tail' },
    ],
    tip: {
      zh: '/f/ 是上齿轻咬下唇、让气流从缝隙吹出的摩擦音，不需要振动声带。',
      en: 'For /f/, rest the upper teeth on the lower lip and blow air through the gap. The voice does not buzz.',
    },
  },
  G: {
    name: '/dʒiː/',
    sound: '/g/',
    examples: [
      { word: 'goat', zh: '山羊', en: 'a farm animal with horns' },
      { word: 'grape', zh: '葡萄', en: 'a small round fruit that grows in bunches' },
      { word: 'gift', zh: '礼物', en: 'something you give to someone' },
    ],
    tip: {
      zh: 'G 常读硬音 /g/（goat），在 giant、gym 中读 /dʒ/。先教 /g/，再引入例外。',
      en: 'G is usually a hard /g/ as in goat, but a soft /dʒ/ in giant. Teach the hard sound first.',
    },
  },
  H: {
    name: '/eɪtʃ/',
    sound: '/h/',
    examples: [
      { word: 'hat', zh: '帽子', en: 'something you wear on your head' },
      { word: 'horse', zh: '马', en: 'a large animal you can ride' },
      { word: 'house', zh: '房子', en: 'a building where people live' },
    ],
    tip: {
      zh: '/h/ 是轻轻呼出的气声，像对着镜子哈气，不需要用力。',
      en: 'The /h/ is a soft breath, like breathing on a window. No need to push.',
    },
  },
  I: {
    name: '/aɪ/',
    sound: '/ɪ/',
    examples: [
      { word: 'insect', zh: '昆虫', en: 'a small animal with six legs' },
      { word: 'ink', zh: '墨水', en: 'a liquid used for writing and drawing' },
      { word: 'igloo', zh: '冰屋', en: 'a house built from blocks of ice and snow' },
    ],
    tip: {
      zh: 'I 的字母名读 /aɪ/，常见发音 /ɪ/ 更短更松，如 ink。先教短音，避免和字母名混淆。',
      en: 'The name rhymes with “eye”, but the common sound /ɪ/ is short and relaxed, as in ink.',
    },
  },
  J: {
    name: '/dʒeɪ/',
    sound: '/dʒ/',
    examples: [
      { word: 'jam', zh: '果酱', en: 'a sweet spread for bread' },
      { word: 'jet', zh: '喷气式飞机', en: 'a fast airplane' },
      { word: 'juice', zh: '果汁', en: 'a drink made from fruit' },
    ],
    tip: {
      zh: '/dʒ/ 是有声的爆破擦音，舌面靠近上颚，声带振动，如 jump 的开头。',
      en: '/dʒ/ is a voiced sound, like the start of jump. Keep the voice on and the tongue relaxed.',
    },
  },
  K: {
    name: '/keɪ/',
    sound: '/k/',
    examples: [
      { word: 'kite', zh: '风筝', en: 'a toy that flies in the wind' },
      { word: 'key', zh: '钥匙', en: 'a tool that opens a lock' },
      { word: 'kangaroo', zh: '袋鼠', en: 'an animal that hops and carries its babies in a pouch' },
    ],
    tip: {
      zh: 'K 的发音 /k/ 与 C 相同，可以放在一起复习，让孩子发现规律。',
      en: 'K sounds like the hard C in cat. Review them together so your child notices the pattern.',
    },
  },
  L: {
    name: '/ɛl/',
    sound: '/l/',
    examples: [
      { word: 'lion', zh: '狮子', en: 'a large wild cat' },
      { word: 'leaf', zh: '叶子', en: 'a flat green part of a plant' },
      { word: 'lamp', zh: '台灯', en: 'something that gives light' },
    ],
    tip: {
      zh: '/l/ 舌尖抵住上齿龈，声音从舌两侧流出，比中文“了”更清晰。',
      en: 'For /l/, touch the tongue tip to the ridge behind the top teeth and let the voice flow around the sides.',
    },
  },
  M: {
    name: '/ɛm/',
    sound: '/m/',
    examples: [
      { word: 'moon', zh: '月亮', en: 'the bright object you see at night' },
      { word: 'milk', zh: '牛奶', en: 'a white drink' },
      { word: 'mouse', zh: '老鼠', en: 'a small animal with a long tail' },
    ],
    tip: {
      zh: '/m/ 双唇闭合，声音从鼻腔出来。可以让孩子用手摸摸鼻子，感受振动。',
      en: 'For /m/, close the lips and let the sound hum through the nose. Let your child feel the hum.',
    },
  },
  N: {
    name: '/ɛn/',
    sound: '/n/',
    examples: [
      { word: 'nest', zh: '鸟巢', en: 'a home built by birds' },
      { word: 'nose', zh: '鼻子', en: 'the part of your face you smell with' },
      { word: 'net', zh: '网', en: 'a mesh used to catch things' },
    ],
    tip: {
      zh: '/n/ 与 /m/ 相似，但舌尖抵住上齿龈，声音同样从鼻腔出来。',
      en: '/n/ is like /m/, but the tongue tip touches the ridge behind the top teeth.',
    },
  },
  O: {
    name: '/oʊ/',
    sound: '/ɑ/',
    examples: [
      { word: 'octopus', zh: '章鱼', en: 'a sea animal with eight arms' },
      { word: 'olive', zh: '橄榄', en: 'a small green or black fruit' },
      { word: 'otter', zh: '水獭', en: 'an animal that swims in rivers' },
    ],
    tip: {
      zh: 'O 的读音较多：字母名是 /oʊ/，常见的短音 /ɑ/ 如 octopus。先教短音，遇到 go 这类长音再引入。',
      en: 'O has several sounds. The name is /oʊ/, and a common short sound is /ɑ/ as in octopus. Introduce the long sound, as in go, later.',
    },
  },
  P: {
    name: '/piː/',
    sound: '/p/',
    examples: [
      { word: 'pig', zh: '猪', en: 'a farm animal that says oink' },
      { word: 'pen', zh: '笔', en: 'a tool for writing' },
      { word: 'pizza', zh: '披萨', en: 'a round food with cheese and toppings' },
    ],
    tip: {
      zh: '/p/ 是清爆破音，双唇闭合后放开，气流较强。可以让孩子把纸巾放在嘴前感受气流。',
      en: 'For /p/, the lips close and release a puff of air. Hold a tissue in front of the mouth to feel it.',
    },
  },
  Q: {
    name: '/kjuː/',
    sound: '/kw/',
    examples: [
      { word: 'queen', zh: '女王', en: 'the female ruler of a country' },
      { word: 'quilt', zh: '被子', en: 'a warm blanket for a bed' },
      { word: 'quick', zh: '快的', en: 'moving fast' },
    ],
    tip: {
      zh: 'Q 几乎总与 u 一起出现，读作 /kw/。先练 quick 的开头，再读整个单词。',
      en: 'Q almost always appears with u and sounds like /kw/. Practice the start of quick, then the whole word.',
    },
  },
  R: {
    name: '/ɑːr/',
    sound: '/r/',
    examples: [
      { word: 'rabbit', zh: '兔子', en: 'a small animal with long ears' },
      { word: 'red', zh: '红色', en: 'the color of an apple' },
      { word: 'rainbow', zh: '彩虹', en: 'colors in the sky after rain' },
    ],
    tip: {
      zh: '/r/ 舌尖不接触上颚，舌身稍后缩，声音柔和。不要卷得太用力。',
      en: 'For /r/, the tongue does not touch the roof of the mouth. Keep the sound soft and relaxed.',
    },
  },
  S: {
    name: '/ɛs/',
    sound: '/s/',
    examples: [
      { word: 'sun', zh: '太阳', en: 'the star that gives us light in the day' },
      { word: 'sock', zh: '袜子', en: 'something you wear on your feet' },
      { word: 'star', zh: '星星', en: 'a bright point in the night sky' },
    ],
    tip: {
      zh: '/s/ 是嘶嘶的摩擦音，舌尖靠近上齿，声音要轻，不要加元音。',
      en: 'The /s/ is a soft hiss made with the tongue tip near the top teeth. Do not add a vowel.',
    },
  },
  T: {
    name: '/tiː/',
    sound: '/t/',
    examples: [
      { word: 'turtle', zh: '乌龟', en: 'a slow animal with a hard shell' },
      { word: 'tiger', zh: '老虎', en: 'a large striped cat' },
      { word: 'table', zh: '桌子', en: 'furniture you eat or work on' },
    ],
    tip: {
      zh: '/t/ 与 /d/ 位置相同，但 /t/ 是清音，不振动声带，放开时有一股短促的气。',
      en: 'The /t/ uses the same tongue position as /d/, but it is voiceless and releases a short puff of air.',
    },
  },
  U: {
    name: '/juː/',
    sound: '/ʌ/',
    examples: [
      { word: 'umbrella', zh: '雨伞', en: 'something you hold when it rains' },
      { word: 'up', zh: '向上', en: 'toward a higher place' },
      { word: 'under', zh: '在……下面', en: 'below something' },
    ],
    tip: {
      zh: '常见发音 /ʌ/ 是短促放松的元音，如 umbrella 里的第一个音，不要读成字母名 /juː/。',
      en: 'The common sound /ʌ/ in umbrella is short and relaxed. It is not the letter name /juː/.',
    },
  },
  V: {
    name: '/viː/',
    sound: '/v/',
    examples: [
      { word: 'van', zh: '货车', en: 'a large vehicle for carrying things' },
      { word: 'vest', zh: '背心', en: 'a sleeveless top' },
      { word: 'violin', zh: '小提琴', en: 'a stringed musical instrument' },
    ],
    tip: {
      zh: '/v/ 的口型与 /f/ 相同，但声带要振动。可以让孩子把手放在喉咙上感受震动。',
      en: 'The /v/ uses the same lip position as /f/, but the voice buzzes. Let your child feel the buzz at the throat.',
    },
  },
  W: {
    name: '/ˈdʌbəljuː/',
    sound: '/w/',
    examples: [
      { word: 'water', zh: '水', en: 'a clear drink' },
      { word: 'watch', zh: '手表', en: 'something you wear to check the time' },
      { word: 'wolf', zh: '狼', en: 'a wild animal that howls' },
    ],
    tip: {
      zh: '/w/ 是双唇收圆后迅速打开的音，像吹口哨前的口型，并带出后面的元音。',
      en: 'For /w/, round the lips as if to whistle, then open quickly into the vowel that follows.',
    },
  },
  X: {
    name: '/ɛks/',
    sound: '/ks/',
    examples: [
      { word: 'box', zh: '盒子', en: 'a container with four sides' },
      { word: 'fox', zh: '狐狸', en: 'a wild animal with a bushy tail' },
      { word: 'six', zh: '六', en: 'the number after five' },
    ],
    tip: {
      zh: 'X 在单词中间或末尾最常读 /ks/，如 box、fox。词首的 X 较少见，可以以后再学。',
      en: 'X most often sounds like /ks/ in the middle or at the end of words, as in box and fox. Words starting with X are less common.',
    },
  },
  Y: {
    name: '/waɪ/',
    sound: '/j/',
    examples: [
      { word: 'yellow', zh: '黄色', en: 'the color of the sun' },
      { word: 'yogurt', zh: '酸奶', en: 'a thick food made from milk' },
      { word: 'yo-yo', zh: '悠悠球', en: 'a toy you move up and down on a string' },
    ],
    tip: {
      zh: 'Y 在词首作辅音读 /j/，如 yes、yellow。在词尾常作元音，如 my、happy，可以之后再学。',
      en: 'Y at the start of a word sounds like /j/ in yes. At the end of a word it is usually a vowel, as in my or happy.',
    },
  },
  Z: {
    name: '/ziː/',
    sound: '/z/',
    examples: [
      { word: 'zebra', zh: '斑马', en: 'an animal with black and white stripes' },
      { word: 'zoo', zh: '动物园', en: 'a place where people can see animals' },
      { word: 'zero', zh: '零', en: 'the number 0' },
    ],
    tip: {
      zh: '/z/ 与 /s/ 口型相同，但声带振动，像蜜蜂的嗡嗡声。',
      en: '/z/ is the voiced partner of /s/. It buzzes like a bee.',
    },
  },
}

export type LocalizedLetterGuide = ReturnType<typeof getLetterGuide>

export function getLetterGuide(letter: Letter, locale: Locale) {
  const entry = LETTER_ENTRIES[letter]
  const isEnglish = locale === 'en'
  const localize = locale === 'zh-hant' ? toTraditional : (text: string) => text

  const examples = entry.examples.map((example) => ({
    word: example.word,
    meaning: localize(isEnglish ? example.en : example.zh),
  }))

  return {
    letter,
    name: entry.name,
    sound: entry.sound,
    examples,
    examplesText: entry.examples.map((example) => example.word).join(isEnglish ? ', ' : '、'),
    answer: localize(isEnglish ? LETTER_ANSWERS[letter].en : LETTER_ANSWERS[letter].zh),
    tip: localize(isEnglish ? entry.tip.en : entry.tip.zh),
  }
}
