import * as OpenCC from 'opencc-js'

let simplifiedToTaiwan: ((text: string) => string) | null = null

function getSimplifiedToTaiwanConverter() {
  if (!simplifiedToTaiwan) {
    simplifiedToTaiwan = OpenCC.Converter({ from: 'cn', to: 'twp' })
  }
  return simplifiedToTaiwan
}

const TAIWAN_PHRASE_REPLACEMENTS: readonly [RegExp, string][] = [
  [/輔音/g, '子音'],
  [/元音/g, '母音'],
  [/單詞/g, '單字'],
  [/視頻/g, '影片'],
  [/公交車/g, '公車'],
  // opencc's Taiwan phrase table turns 声明 into 宣告, but the site's
  // disclosure page is 披露声明 (a statement of disclosure), which must stay
  // 披露聲明. No source text uses 宣告 legitimately, so restore it wholesale.
  [/宣告/g, '聲明'],
  // Taiwan parents say 學英文, not 學英語 (mainland wording): Taiwan
  // parenting/education sites (e.g. faqs.tw, topeng.tw) use 學英文
  // throughout. The kids guide lists both simplified variants side by side,
  // which collapse into one phrase after this replacement — dedupe below.
  [/學英語/g, '學英文'],
  [/小孩學英文、小孩學英文、兒童學英文、兒童學英文/g, '小孩學英文、兒童學英文'],
  [/周末/g, '週末'],
  [/家長英語/g, '家長英文'],
  [/英語班/g, '英文班'],
  [/小學英語/g, '小學英文'],
  [/英語的聲音/g, '英文的聲音'],
  [/重復/g, '重複'],
  // Empirical mainland/OpenCC residuals caught in 2026-12-15 audit:
  [/質量/g, '品質'],
  [/音頻/g, '音訊'],
  [/屏幕/g, '螢幕'],
  [/打印/g, '列印'],
  [/反饋/g, '回饋'],
  [/短語/g, '片語'],
  [/酸奶/g, '優格'],
  [/土豆/g, '馬鈴薯'],
  [/賬/g, '帳'],
  [/家長髮/g, '家長發'],
  [/連線詞/g, '連接詞'],
  [/復讀/g, '複讀'],
  [/復習/g, '複習'],
  [/繫結/g, '綁定'],
  [/併為/g, '並為'],
  [/併購買/g, '並購買'],
  [/(別|不是|貪多|還是)隻/g, '$1只'],
  // Empirical OpenCC over-corrections & idempotency fixes (2026-12-15):
  // - 头发+出/音/光 (e.g. 石头发出, 木头发出, 开头发音, 长长发光) mis-parsed as hair 髮
  // - 2nd-pass OpenCC phrase re-matches on Traditional text (適合家, 低級別, 雙詞組合, 發光盤子)
  [/髮(出|音|光)/g, '發$1'],
  [/適閤家/g, '適合家'],
  [/低階別/g, '低級別'],
  [/雙片語合/g, '雙詞組合'],
  [/發光碟子/g, '發光盤子'],
]

const MAX_CACHE_SIZE = 10_000
const conversionCache = new Map<string, string>()
const convertedOutputs = new Set<string>()

export function toTraditional(text: string) {
  if (!text) return text
  if (convertedOutputs.has(text)) return text
  const cached = conversionCache.get(text)
  if (cached !== undefined) return cached

  let result = getSimplifiedToTaiwanConverter()(text)
  for (const [pattern, replacement] of TAIWAN_PHRASE_REPLACEMENTS) {
    result = result.replace(pattern, replacement)
  }

  if (conversionCache.size >= MAX_CACHE_SIZE) {
    conversionCache.clear()
    convertedOutputs.clear()
  }
  conversionCache.set(text, result)
  convertedOutputs.add(result)
  return result
}

export function toTraditionalDeep<T>(value: T): T {
  if (typeof value === 'string') return toTraditional(value) as T
  if (Array.isArray(value)) return value.map((item) => toTraditionalDeep(item)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, toTraditionalDeep(item)]),
    ) as T
  }
  return value
}
