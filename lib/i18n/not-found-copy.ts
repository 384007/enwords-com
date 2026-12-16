import type { Locale } from '@/lib/i18n/config'

// Keep 404 copy isolated from lib/i18n/index.ts (and OpenCC) so cold 404
// renders never pay dictionary initialization CPU inside the Worker.
export const NOT_FOUND_COPY: Record<
  Locale,
  { code: string; title: string; message: string; backHome: string }
> = {
  en: {
    code: '404',
    title: 'Page not found',
    message: 'The page may have moved, or it is not published yet.',
    backHome: 'Back to home',
  },
  zh: {
    code: '404',
    title: '页面不存在',
    message: '您访问的页面可能已经移动，或者还没有上线。',
    backHome: '返回首页',
  },
  'zh-hant': {
    code: '404',
    title: '頁面不存在',
    message: '您造訪的頁面可能已經移動，或者還沒有上線。',
    backHome: '返回首頁',
  },
}
