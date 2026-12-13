/**
 * EnWords Brand Design Tokens (Single Source of Truth)
 * Mirrors CSS custom properties in app/globals.css for use in TypeScript,
 * metadata, manifest, JSON-LD, and server/client components.
 */

export const BRAND_IDENTITY = {
  name: 'EnWords',
  domain: 'enwords.com',
  url: 'https://enwords.com',
  ageRange: '2-6',
  positioning: {
    zh: '面向全球 2–6 岁儿童及家庭的免费 ABC 英语启蒙站——以戴着蓝色鲨鱼帽、手举亮紫 A 积木与暖金 E 积木的 3D 小男孩为陪伴伙伴，陪孩子每天点亮一个字母、一个单词、一个小故事。',
    en: 'A free ABC early-English learning space for children ages 2–6 and families around the world—with a friendly 3D boy in a blue shark cap holding a bright-purple A block and a warm-gold E block, turning one letter, one word, and one tiny story into a calm, joyful daily habit.',
  },
  logo: {
    mark: '/icon.svg?v=20261214b',
    iconPng: '/icons/icon-512x512.png?v=20261214b',
    headerIcon: '/icons/icon-96x96.png?v=20261214b',
    appleTouchIcon: '/apple-icon.png?v=20261214b',
    safariMaskIcon: '/safari-pinned-tab.svg?v=20261214b',
    safariMaskColor: '#8A00F6',
    mascot: '3D boy in a blue shark cap holding a bright-purple A block and a warm-gold E block',
    minSizePx: { icon: 16, uiIcon: 32, horizontalLockupWidth: 120, verticalLockupWidth: 96 },
    clearSpaceRatio: 0.5,
  },
} as const

export const BRAND_COLORS = {
  /** 60% — Page canvas & night-story backdrop */
  background: {
    base: '#240049',
    sunken: '#1B0038',
    topGradient: '#2C0058',
  },
  /** 10% — Primary interactive accents & left "A" alphabet block */
  primary: {
    base: '#8A00F6',
    hover: '#A233FF',
    highlight: '#AE52FF',
    active: '#6800BF',
    foreground: '#FCFBFF',
  },
  /** 25% — Elevated surfaces, cards, dividers & body text */
  surface: {
    card: '#360066',
    elevated: '#43097A',
    border: '#5F279E',
  },
  /** 5% — Sparkle highlights, letter focus & right "E" alphabet block */
  accent: {
    base: '#F8C153',
    light: '#FFDE8A',
    deep: '#DC9822',
    star: '#D98E1A',
    foreground: '#240049',
  },
  /** Neutrals & text hierarchy */
  text: {
    primary: '#F9F7FD',
    muted: '#BBB2CE',
  },
  /** Semantic feedback */
  semantic: {
    success: '#4ADE80',
    destructive: '#FF6B81',
  },
} as const

export const COLOR_USAGE_RATIO = {
  deepPurpleBackdrop: '60%',
  plumSurfaceAndOffWhiteText: '25%',
  brightPurplePrimaryAction: '10%',
  warmGoldAccentHighlight: '5%',
} as const

export const BRAND_TYPOGRAPHY = {
  families: {
    display:
      "'Fredoka Variable', ui-rounded, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    sansEn:
      "'Fredoka Variable', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    sansZhHans:
      "'Fredoka Variable', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'Source Han Sans SC', ui-sans-serif, system-ui, sans-serif",
    sansZhHant:
      "'Fredoka Variable', 'PingFang TC', 'Hiragino Sans CNS', 'Microsoft JhengHei', 'Noto Sans CJK TC', 'Source Han Sans TC', ui-sans-serif, system-ui, sans-serif",
    phonetic: "'Noto Sans', 'Segoe UI', 'PingFang SC', ui-sans-serif, system-ui, sans-serif",
  },
  scale: {
    heroH1: { mobile: '2.75rem', desktop: '3.75rem', weight: 700, lineHeight: 1.12 },
    pageH1: { mobile: '2.25rem', desktop: '3rem', weight: 700, lineHeight: 1.18 },
    sectionH2: { mobile: '1.75rem', desktop: '2.25rem', weight: 700, lineHeight: 1.25 },
    cardH3: { mobile: '1.25rem', desktop: '1.5rem', weight: 700, lineHeight: 1.35 },
    story: { mobile: '1.125rem', desktop: '1.25rem', weight: 500, lineHeight: 1.8 },
    bodyLead: { mobile: '1rem', desktop: '1.125rem', weight: 400, lineHeight: 1.78 },
    body: { mobile: '0.9375rem', desktop: '1rem', weight: 400, lineHeight: 1.65 },
    chip: { mobile: '0.875rem', desktop: '0.875rem', weight: 600, lineHeight: 1.4 },
    caption: { mobile: '0.75rem', desktop: '0.875rem', weight: 400, lineHeight: 1.5 },
  },
} as const

export const BRAND_RADII = {
  base: '1.25rem',
  tile: '1rem',
  card: '1.5rem',
  pill: '9999px',
} as const

export type BrandColors = typeof BRAND_COLORS
export type BrandTypography = typeof BRAND_TYPOGRAPHY
