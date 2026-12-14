import { notFound } from 'next/navigation'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { en } from '@/lib/i18n/dictionaries/en'
import { zh, type Dictionary } from '@/lib/i18n/dictionaries/zh'
import { toTraditionalDeep } from '@/lib/i18n/traditional'

let zhHantCache: Dictionary | null = null

function getZhHantDictionary(): Dictionary {
  if (zhHantCache) return zhHantCache
  const zhHantBase = toTraditionalDeep(zh)
  zhHantCache = {
    ...zhHantBase,
    languages: zh.languages,
  }
  return zhHantCache
}

const traditionalCache = new WeakMap<object, unknown>()

export function getDictionary(locale: Locale): Dictionary {
  if (locale === 'en') return en
  if (locale === 'zh-hant') return getZhHantDictionary()
  return zh
}

export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return locale
}

/** Simplified-Chinese content is converted for zh-hant; other locales pass through unchanged. */
export function localizeContent<T>(content: T, locale: Locale): T {
  if (locale !== 'zh-hant') return content
  if (content && typeof content === 'object') {
    const cached = traditionalCache.get(content)
    if (cached !== undefined) return cached as T
    const converted = toTraditionalDeep(content)
    traditionalCache.set(content, converted)
    return converted
  }
  return toTraditionalDeep(content)
}
