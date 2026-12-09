export const LOCALES = ['zh', 'zh-hant', 'en'] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'en'

export const CHINESE_LOCALES: readonly Locale[] = ['zh', 'zh-hant']

export const LOCALE_META: Record<Locale, { path: string; htmlLang: string; hreflang: string; ogLocale: string }> = {
  zh: { path: '/zh', htmlLang: 'zh-Hans', hreflang: 'zh-Hans', ogLocale: 'zh_CN' },
  'zh-hant': { path: '/zh-hant', htmlLang: 'zh-Hant', hreflang: 'zh-Hant', ogLocale: 'zh_TW' },
  en: { path: '/en', htmlLang: 'en', hreflang: 'en', ogLocale: 'en_US' },
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

export function localePath(locale: Locale, path = '') {
  return `${LOCALE_META[locale].path}${path}`
}

export function earlyEnglishPath(locale: Locale) {
  if (locale === 'en') return localePath(locale, '/preschool-english')
  return localePath(locale, '/early-english')
}
