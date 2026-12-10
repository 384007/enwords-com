import type { Metadata } from 'next'
import { ThemeWordPage, themeMetadata } from '@/components/theme-word-page'
import { resolveLocale } from '@/lib/i18n'

type ThemePageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: ThemePageProps): Promise<Metadata> {
  const locale = await resolveLocale(params)
  return themeMetadata('body-parts', locale)
}

export default async function ThemePage({ params }: ThemePageProps) {
  const locale = await resolveLocale(params)
  return <ThemeWordPage theme="body-parts" locale={locale} />
}
