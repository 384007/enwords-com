'use client'

import { LogIn } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useAuth } from '@/components/auth/auth-context'
import type { Locale } from '@/lib/i18n/config'

const LazyAccountMenu = dynamic(
  () => import('@/components/web3/header-wallet-button').then((m) => m.HeaderAccountMenu),
  { ssr: false },
)

function signInLabel(locale: Locale): string {
  if (locale === 'zh') return '登录'
  if (locale === 'zh-hant') return '登入'
  return 'Sign in'
}

export function HeaderAuthButton({ locale }: { locale: Locale }) {
  const { user, openLoginModal } = useAuth()

  if (user) {
    return <LazyAccountMenu locale={locale} />
  }

  return (
    <button
      type="button"
      onClick={openLoginModal}
      className="group relative inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-primary via-[#9d1aff] to-primary px-4 py-2 text-sm font-bold text-primary-foreground shadow-[0_8px_24px_-6px_rgba(138,0,246,0.55)] ring-1 ring-white/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_-6px_rgba(248,193,83,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5"
    >
      <LogIn aria-hidden="true" className="size-4 text-accent transition-transform group-hover:scale-110" />
      <span className="whitespace-nowrap">{signInLabel(locale)}</span>
    </button>
  )
}
