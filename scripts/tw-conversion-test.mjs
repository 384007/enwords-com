#!/usr/bin/env node
/**
 * Read-only regression test suite for Traditional Chinese (Taiwan) conversion
 * in lib/i18n/traditional.ts.
 *
 * Covers:
 *   1. Forward Taiwan-usage replacements (只/隻, 質量/品質, 賬/帳, 視頻/影片, 單詞/單字, etc.)
 *   2. Reverse / context non-interference (no false positives on 隻/發/盤/聲明)
 *   3. Idempotency: toTraditional(toTraditional(s)) === toTraditional(s) on fixtures & full repo
 *   4. Simplified input isolation: toTraditionalDeep does not mutate Simplified sources
 *   5. Full-repo zh-hant Rule B residual check after toTraditional()
 *
 * Usage: node scripts/tw-conversion-test.mjs [--help]
 */

import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { toTraditional, toTraditionalDeep } from '../lib/i18n/traditional.ts'
import {
  CHRISTMAS_SONGS_GUIDE,
  ENGLISH_STORIES_GUIDE,
  PHONICS_SONG_GUIDE,
} from '../lib/content/guides.ts'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')

if (process.argv.includes('-h') || process.argv.includes('--help')) {
  console.log('Usage: node scripts/tw-conversion-test.mjs [--help]')
  console.log('Read-only context regression tests for lib/i18n/traditional.ts.')
  process.exit(0)
}

const stats = { passed: 0, failed: 0, groups: {} }

function test(group, name, fn) {
  stats.groups[group] ??= { passed: 0, failed: 0 }
  try {
    fn()
    stats.passed += 1
    stats.groups[group].passed += 1
  } catch (err) {
    stats.failed += 1
    stats.groups[group].failed += 1
    console.error(`FAIL [${group}] ${name}: ${err.message}`)
  }
}

// 1. 正向替换 (Forward replacements)
const FORWARD_CASES = [
  ['视频教学', '影片教學'],
  ['背单词', '背單字'],
  ['忽视音频质量', '忽視音訊品質'],
  ['账号登录和买账', '帳號登入和買帳'],
  ['屏幕显示', '螢幕顯示'],
  ['免费打印闪卡', '免費列印閃卡'],
  ['及时反馈', '及時回饋'],
  ['日常短语', '日常片語'],
  ['早餐吃酸奶和土豆', '早餐吃優格和馬鈴薯'],
  ['小孩学英语', '小孩學英文'],
  ['辅音和元音', '子音和母音'],
  ['坐公交车', '坐公車'],
  ['周末复习和复读', '週末複習和複讀'],
  ['家长英语班和小学英语', '家長英文班和小學英文'],
  ['英语的声音要重复听', '英文的聲音要重複聽'],
  ['披露声明', '披露聲明'],
  ['连接词和绑定账号', '連接詞和綁定帳號'],
  ['并为孩子并购买绘本', '並為孩子並購買繪本'],
  ['家长发音和家长发指令', '家長發音和家長發指令'],
  ['别只数词量、不是只学、贪多只会、还是只用', '別只數詞量、不是只學、貪多只會、還是只用'],
  ['一只小猫和两只小鸟', '一隻小貓和兩隻小鳥'],
  ['单曲循环', '單曲迴圈'],
  ['比单曲循环半小时更有效', '比單曲迴圈半小時更有效'],
]

for (const [input, expected] of FORWARD_CASES) {
  test('正向替换', `${input} -> ${expected}`, () => {
    assert.equal(toTraditional(input), expected)
  })
}

// 2. 反向不误伤 (Context / anti-overcorrection)
const NO_OVERCORRECTION_CASES = [
  ['一只会在雨中唱歌的小青蛙', '一隻會在雨中唱歌的小青蛙'],
  ['两只眼睛亮晶晶', '兩隻眼睛亮晶晶'],
  ['只教一个字母、只看十分钟', '只教一個字母、只看十分鐘'],
  ['只要每天十分钟就够了', '只要每天十分鐘就夠了'],
  ['石头发出沉闷的声音', '石頭發出沉悶的聲音'],
  ['木头发出轻响', '木頭發出輕響'],
  ['字母开头发音对上', '字母開頭發音對上'],
  ['长长发光的尾巴', '長長發光的尾巴'],
  ['假发和头发', '假髮和頭髮'],
  ['发光盘子在空中飞', '發光盤子在空中飛'],
  ['小孩学英文、小孩学英语、儿童学英文、儿童学英语', '小孩學英文、兒童學英文'],
]

for (const [input, expected] of NO_OVERCORRECTION_CASES) {
  test('反向不误伤', `${input} -> ${expected}`, () => {
    assert.equal(toTraditional(input), expected)
  })
}

// 3. 幂等性 (Idempotency)
const IDEMPOTENT_DIRECT_TRAD = [
  '適合家庭',
  '最低級別',
  '雙詞組合',
  '發光盤子',
  '影片品質、帳號、單字',
  '一隻小貓與別只數',
  '單曲迴圈',
]

for (const sample of IDEMPOTENT_DIRECT_TRAD) {
  test('幂等性', `direct Traditional stays stable: ${sample}`, () => {
    assert.equal(toTraditional(sample), sample)
  })
}

for (const [input] of [...FORWARD_CASES, ...NO_OVERCORRECTION_CASES]) {
  test('幂等性', `2x === 1x: ${input}`, () => {
    const once = toTraditional(input)
    const twice = toTraditional(once)
    assert.equal(twice, once)
  })
}

const REPO_ZH_FILES = [
  'lib/i18n/dictionaries/zh.ts',
  'lib/content/guides.ts',
  'lib/content/compare-guides.ts',
  'lib/content/parent-questions.ts',
  'lib/content/letters.ts',
  'lib/content/zh-translations.ts',
  'lib/content/letter-words/part1.ts',
  'lib/content/letter-words/part2.ts',
  'lib/content/letter-words/part3.ts',
  'lib/content/letter-words/part4.ts',
]

for (const rel of REPO_ZH_FILES) {
  test('幂等性', `full-file idempotency: ${rel}`, () => {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8')
    const once = toTraditional(raw)
    const twice = toTraditional(once)
    assert.equal(twice, once, `Non-idempotent conversion detected in ${rel}`)
  })
}

// 4. 简体输入不受影响 (Simplified input isolation)
test('简体输入隔离', 'toTraditionalDeep does not mutate input object or arrays', () => {
  const source = {
    title: '小孩学英文：每天看一支单词视频',
    nested: {
      note: '音频质量、账号登录、只教一个字母、一只小猫',
      items: ['短语', '酸奶', '土豆', '屏幕'],
    },
    count: 26,
  }
  const snapshot = JSON.stringify(source)
  const converted = toTraditionalDeep(source)

  assert.equal(JSON.stringify(source), snapshot, 'Simplified source object was mutated')
  assert.notEqual(converted, source)
  assert.equal(converted.title, '小孩學英文：每天看一支單字影片')
  assert.equal(converted.nested.note, '音訊品質、帳號登入、只教一個字母、一隻小貓')
  assert.deepEqual(converted.nested.items, ['片語', '優格', '馬鈴薯', '螢幕'])
  assert.equal(converted.count, 26)
})

test('简体输入隔离', 'Simplified source files retain Simplified terms untouched', () => {
  const zhDict = fs.readFileSync(path.join(ROOT, 'lib/i18n/dictionaries/zh.ts'), 'utf8')
  const zhTrans = fs.readFileSync(path.join(ROOT, 'lib/content/zh-translations.ts'), 'utf8')
  assert.ok(zhDict.includes('小孩学英文'), 'zh.ts should stay Simplified')
  assert.ok(zhDict.includes('视频'), 'zh.ts should keep 简体 视频')
  assert.ok(zhTrans.includes('单词') || zhTrans.includes('宝宝'), 'zh-translations.ts should stay Simplified')
})

// 5. 全库 zh-hant 规则 B 残留扫描
const RULE_B_BAD_TERMS = [
  '視頻', '軟件', '信息', '質量', '默認', '網絡', '程序', '支持', '小學', '激活',
  '鼠標', '點擊', '鏈接', '在線', '服務器', '數據庫', '緩存', '插件', '內存', '硬盤',
  '優盤', '光盤', '打印', '屏幕', '音頻', '反饋', '賬號', '賬戶', '分辨率', '寬帶',
  '接口', '菜單', '設置', '登錄', '文件夾', '公交車', '出租車', '地鐵', '空調', '宇航員',
  '酸奶', '西紅柿', '土豆', '菠蘿', '單詞', '短語', '學英語', '輔音', '元音', '家長髮',
  '連線詞', '復習',
]

// Exclude zh-translations.ts '發光盤子' (a glowing plate, not 光盤 CD) and comment lines
for (const rel of ['lib/i18n/dictionaries/zh.ts', 'lib/content/guides.ts', 'lib/content/compare-guides.ts', 'lib/content/parent-questions.ts', 'lib/content/letters.ts']) {
  test('全库转换残留', `0 Rule B residuals after toTraditional(): ${rel}`, () => {
    const raw = fs.readFileSync(path.join(ROOT, rel), 'utf8')
    const converted = toTraditional(raw)
    const hits = []
    for (const bad of RULE_B_BAD_TERMS) {
      if (bad === '小學') continue // allowlisted in seo-ops/lint-allow.txt (小學/國小 handled per context)
      if (converted.includes(bad)) hits.push(bad)
    }
    assert.deepEqual(hits, [], `Found residual terms in ${rel}: ${hits.join(', ')}`)
  })
}

for (const [name, guide] of [
  ['CHRISTMAS_SONGS_GUIDE', CHRISTMAS_SONGS_GUIDE],
  ['PHONICS_SONG_GUIDE', PHONICS_SONG_GUIDE],
  ['ENGLISH_STORIES_GUIDE', ENGLISH_STORIES_GUIDE],
]) {
  test('全库转换残留', `3 new guides zh-hant scan 0 Rule B residuals: ${name}`, () => {
    const tradJson = JSON.stringify(toTraditionalDeep(guide))
    const hits = []
    for (const bad of RULE_B_BAD_TERMS) {
      if (bad === '小學') continue
      if (tradJson.includes(bad)) hits.push(bad)
    }
    assert.ok(!/(?:^|[^例單字])詞影片/.test(tradJson), `Found 詞影片 in ${name}`)
    assert.deepEqual(hits, [], `Found Rule B residuals in ${name}: ${hits.join(', ')}`)
  })
}

console.log('=== tw-conversion-test summary ===')
for (const [group, g] of Object.entries(stats.groups)) {
  console.log(`  ${group}: ${g.passed} passed, ${g.failed} failed`)
}
console.log(`Total: ${stats.passed} passed, ${stats.failed} failed`)

if (stats.failed > 0) process.exit(1)
