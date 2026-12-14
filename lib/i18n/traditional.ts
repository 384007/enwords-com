import * as OpenCC from 'opencc-js'

const simplifiedToTaiwan = OpenCC.Converter({ from: 'cn', to: 'twp' })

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
]

export function toTraditional(text: string) {
  let result = simplifiedToTaiwan(text)
  for (const [pattern, replacement] of TAIWAN_PHRASE_REPLACEMENTS) {
    result = result.replace(pattern, replacement)
  }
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
