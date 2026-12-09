import { permanentRedirect } from 'next/navigation'
import { resolveLocale } from '@/lib/i18n'
import { localePath } from '@/lib/i18n/config'

type VideosIndexPageProps = {
  params: Promise<{ locale: string }>
}

export default async function VideosIndexPage({ params }: VideosIndexPageProps) {
  const locale = await resolveLocale(params)
  permanentRedirect(localePath(locale, '/words'))
}
