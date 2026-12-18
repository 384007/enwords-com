'use client'

import type { AuthUser } from '@/components/auth/auth-context'
import { WalletConnectModal } from '@/components/web3/wallet-connect-modal'
import { WalletProvider } from '@/components/web3/wallet-context'
import type { Locale } from '@/lib/i18n/config'

export default function LazyWalletLogin({
  locale,
  onSuccess,
  onClose,
}: {
  locale: Locale
  onSuccess: (user: AuthUser) => void
  onClose: () => void
}) {
  return (
    <WalletProvider initialModalOpen onSuccess={onSuccess} onRequestClose={onClose}>
      <WalletConnectModal locale={locale} />
    </WalletProvider>
  )
}
