'use client'

import { Check, ChevronDown, Copy, Edit3, LogOut, Network } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useAuth } from '@/components/auth/auth-context'
import { ChainGlyph, WalletAvatar } from '@/components/web3/chain-icons'
import type { Locale } from '@/lib/i18n/config'
import {
  EVM_CHAINS,
  formatShortAddress,
  resolveChainBadge,
  type ChainFamily,
  type EvmChainConfig,
} from '@/lib/web3/chains'
import { getWeb3Copy } from '@/lib/web3/i18n'
import { cn } from '@/lib/utils'

type Eip1193Like = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

export function HeaderAccountMenu({ locale }: { locale: Locale }) {
  const { user, setAuthenticatedUser, updateDisplayName, disconnect } = useAuth()
  const copy = getWeb3Copy(locale)

  const [menuOpen, setMenuOpen] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [nameFeedback, setNameFeedback] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [switchingChainId, setSwitchingChainId] = useState<number | null>(null)
  const [networkError, setNetworkError] = useState<string | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setMenuOpen(false)
        setEditingName(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setEditingName(false)
      }
    }
    window.addEventListener('mousedown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  if (!user) return null

  const chainFamily = user.chainFamily as ChainFamily
  const badge = resolveChainBadge(chainFamily, user.chainId, user.chainName)
  const displayLabel = user.displayName || formatShortAddress(user.address, 5, 4)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(user.address)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard unavailable
    }
  }

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault()
    setSavingName(true)
    setNameFeedback(null)
    const ok = await updateDisplayName(draftName)
    setSavingName(false)
    if (ok) {
      setEditingName(false)
      setNameFeedback(copy.nameSaved)
      window.setTimeout(() => setNameFeedback(null), 2200)
    }
  }

  const handleResetName = async () => {
    setSavingName(true)
    const ok = await updateDisplayName('')
    setSavingName(false)
    if (ok) {
      setDraftName('')
      setEditingName(false)
      setNameFeedback(copy.nameSaved)
      window.setTimeout(() => setNameFeedback(null), 2200)
    }
  }

  const switchEvmChain = async (chain: EvmChainConfig) => {
    if (chainFamily !== 'evm') return
    const provider =
      typeof window !== 'undefined'
        ? (window as unknown as { ethereum?: Eip1193Like }).ethereum
        : undefined
    if (provider) {
      try {
        await provider.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: chain.chainHex }],
        })
      } catch (err) {
        const code = (err as { code?: number })?.code
        if (code === 4902) {
          await provider.request({
            method: 'wallet_addEthereumChain',
            params: [
              {
                chainId: chain.chainHex,
                chainName: chain.name,
                nativeCurrency: chain.nativeCurrency,
                rpcUrls: [...chain.rpcUrls],
                blockExplorerUrls: [chain.explorerUrl],
              },
            ],
          })
        } else {
          throw err
        }
      }
    }

    const nextChainId = `eip155:${chain.chainId}`
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chainId: nextChainId, chainName: chain.name }),
    })
    if (res.ok) {
      const data = (await res.json()) as { user: typeof user }
      setAuthenticatedUser(data.user)
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        onClick={() => {
          setMenuOpen((prev) => !prev)
          setNetworkError(null)
        }}
        className="inline-flex h-10 items-center gap-2 rounded-full border border-border/90 bg-card/90 pr-3 pl-1.5 text-sm font-semibold text-foreground shadow-sm transition hover:border-accent hover:bg-surface-elevated focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <WalletAvatar address={user.address} size={28} />
        <span className="max-w-[120px] truncate sm:max-w-[160px]">{displayLabel}</span>
        <span
          className="hidden items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline-flex"
          style={{
            backgroundColor: `${badge.color}24`,
            color: badge.color === '#002D74' ? '#93C5FD' : badge.color,
          }}
        >
          <span className="size-1.5 rounded-full bg-current" />
          {badge.shortName}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn('size-4 text-muted-foreground transition-transform', menuOpen && 'rotate-180')}
        />
      </button>

      {menuOpen && (
        <div
          role="dialog"
          aria-label={copy.accountTitle}
          className="ew-modal-panel absolute right-0 z-50 mt-2.5 w-[min(92vw,360px)] overflow-hidden rounded-3xl border border-border/90 bg-gradient-to-b from-[#39036d] to-[#230047] p-4 shadow-[0_24px_64px_-12px_rgba(0,0,0,0.75)]"
        >
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-background/45 p-3">
            <div className="flex min-w-0 items-center gap-3">
              <WalletAvatar address={user.address} size={40} />
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-foreground">{displayLabel}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {formatShortAddress(user.address, 6, 5)} · {user.walletName}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void handleCopy()}
              title={copy.copyAddress}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-border/80 bg-card/80 px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition hover:border-accent hover:text-accent"
            >
              {copied ? <Check aria-hidden="true" className="size-3.5 text-success" /> : <Copy aria-hidden="true" className="size-3.5" />}
              <span>{copied ? copy.copied : copy.copyAddress}</span>
            </button>
          </div>

          <div className="mt-3 rounded-2xl border border-border/70 bg-background/40 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                {copy.displayNameLabel}
              </span>
              {!editingName && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(user.displayName ?? '')
                    setEditingName(true)
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                >
                  <Edit3 aria-hidden="true" className="size-3" />
                  {copy.editName}
                </button>
              )}
            </div>

            {editingName ? (
              <form onSubmit={(e) => void handleSaveName(e)} className="mt-2 space-y-2">
                <input
                  type="text"
                  maxLength={32}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder={copy.displayNamePlaceholder}
                  autoFocus
                  className="w-full rounded-xl border border-border bg-background/80 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
                />
                <div className="flex items-center justify-end gap-2">
                  {user.displayName && (
                    <button
                      type="button"
                      disabled={savingName}
                      onClick={() => void handleResetName()}
                      className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:border-accent hover:text-foreground"
                    >
                      {copy.resetName}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    className="rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    {copy.close}
                  </button>
                  <button
                    type="submit"
                    disabled={savingName}
                    className="rounded-full bg-accent px-3.5 py-1 text-xs font-bold text-accent-foreground transition hover:bg-accent-light disabled:opacity-60"
                  >
                    {savingName ? copy.savingName : copy.saveName}
                  </button>
                </div>
              </form>
            ) : (
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.displayName || formatShortAddress(user.address, 6, 4)}
                </p>
                {nameFeedback && <span className="text-xs font-semibold text-success">{nameFeedback}</span>}
              </div>
            )}
          </div>

          <div className="mt-3 rounded-2xl border border-border/70 bg-background/40 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
                <Network aria-hidden="true" className="size-3.5" />
                {chainFamily === 'evm' ? copy.switchNetwork : copy.activeNetwork}
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                <span style={{ color: badge.color }}>
                  <ChainGlyph family={chainFamily} className="size-3.5" />
                </span>
                {badge.fullName}
              </span>
            </div>

            {chainFamily === 'evm' && (
              <div className="mt-2.5 grid max-h-36 grid-cols-3 gap-1.5 overflow-y-auto pr-0.5">
                {EVM_CHAINS.map((chain) => {
                  const isActive = user.chainId === `eip155:${chain.chainId}`
                  const isSwitching = switchingChainId === chain.chainId
                  return (
                    <button
                      key={chain.chainId}
                      type="button"
                      disabled={Boolean(switchingChainId)}
                      onClick={async () => {
                        setNetworkError(null)
                        setSwitchingChainId(chain.chainId)
                        try {
                          await switchEvmChain(chain)
                        } catch (err) {
                          setNetworkError(err instanceof Error ? err.message : 'Network switch failed')
                        } finally {
                          setSwitchingChainId(null)
                        }
                      }}
                      className={cn(
                        'flex items-center gap-1.5 rounded-xl border px-2 py-1.5 text-left text-xs font-semibold transition',
                        isActive
                          ? 'border-accent bg-accent/20 text-accent'
                          : 'border-border/60 bg-card/60 text-muted-foreground hover:border-accent/60 hover:text-foreground',
                      )}
                    >
                      <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: chain.color }} />
                      <span className="truncate">{isSwitching ? '…' : chain.shortName}</span>
                    </button>
                  )
                })}
              </div>
            )}
            {networkError && <p className="mt-2 text-xs text-destructive">{networkError}</p>}
          </div>

          <button
            type="button"
            onClick={() => {
              setMenuOpen(false)
              void disconnect()
            }}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-border/80 bg-card/60 px-4 py-2.5 text-sm font-semibold text-muted-foreground transition hover:border-destructive/60 hover:bg-destructive/15 hover:text-destructive"
          >
            <LogOut aria-hidden="true" className="size-4" />
            <span>{copy.disconnect}</span>
          </button>
        </div>
      )}
    </div>
  )
}
