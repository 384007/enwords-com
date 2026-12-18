'use client'

import dynamic from 'next/dynamic'
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Locale } from '@/lib/i18n/config'

export type AuthUser = {
  address: string
  profileKey: string
  chainFamily: string
  chainId: string
  chainName: string
  walletName: string
  displayName: string | null
}

type AuthContextValue = {
  user: AuthUser | null
  loginOpen: boolean
  openLoginModal: () => void
  closeLoginModal: () => void
  setAuthenticatedUser: (user: AuthUser | null) => void
  updateDisplayName: (displayName: string) => Promise<boolean>
  disconnect: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

const LazyWalletLoginModal = dynamic(() => import('@/components/web3/lazy-wallet-login'), {
  ssr: false,
})

export function AuthProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loginOpen, setLoginOpen] = useState(false)

  useEffect(() => {
    if (typeof document === 'undefined') return
    if (!document.cookie.split('; ').some((c) => c.startsWith('enwords_has_session='))) {
      return
    }
    let cancelled = false
    fetch('/api/auth/session', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: AuthUser | null } | null) => {
        if (!cancelled && data?.user) {
          setUser(data.user)
        }
      })
      .catch(() => {
        // Ignore transient session fetch errors
      })
    return () => {
      cancelled = true
    }
  }, [])

  const openLoginModal = useCallback(() => {
    setLoginOpen(true)
  }, [])

  const closeLoginModal = useCallback(() => {
    setLoginOpen(false)
  }, [])

  const setAuthenticatedUser = useCallback((nextUser: AuthUser | null) => {
    setUser(nextUser)
    if (nextUser) {
      setLoginOpen(false)
    }
  }, [])

  const updateDisplayName = useCallback(async (displayName: string) => {
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName }),
    })
    if (!res.ok) return false
    const data = (await res.json()) as { user: AuthUser }
    setUser(data.user)
    return true
  }, [])

  const disconnect = useCallback(async () => {
    await fetch('/api/auth/session', { method: 'DELETE' })
    setUser(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loginOpen,
      openLoginModal,
      closeLoginModal,
      setAuthenticatedUser,
      updateDisplayName,
      disconnect,
    }),
    [user, loginOpen, openLoginModal, closeLoginModal, setAuthenticatedUser, updateDisplayName, disconnect],
  )

  return (
    <AuthContext.Provider value={value}>
      {children}
      {loginOpen ? (
        <LazyWalletLoginModal
          locale={locale}
          onSuccess={setAuthenticatedUser}
          onClose={closeLoginModal}
        />
      ) : null}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
