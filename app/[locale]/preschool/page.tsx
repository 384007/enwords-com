import { permanentRedirect } from 'next/navigation'
import { resolveLocale } from '@/lib/i18n'
import { earlyEnglishPath } from '@/lib/i18n/config'

type PreschoolPageProps = {
  params: Promise<{ locale: string }>
}

export default async function PreschoolPage({ params }: PreschoolPageProps) {
  const locale = await resolveLocale(params)
  permanentRedirect(earlyEnglishPath(locale))
}
