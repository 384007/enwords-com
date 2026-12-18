'use client'

import { CheckCircle2, ExternalLink, Loader2, Search, ShieldCheck, Smartphone, Sparkles, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ChainGlyph } from '@/components/web3/chain-icons'
import { useWallet } from '@/components/web3/wallet-context'
import type { Locale } from '@/lib/i18n/config'
import { CHAIN_FAMILIES, WALLET_CATALOG, type ChainFamily } from '@/lib/web3/chains'
import { getWeb3Copy } from '@/lib/web3/i18n'
import { cn } from '@/lib/utils'

export function WalletConnectModal({ locale }: { locale: Locale }) {
  const {
    modalOpen,
    closeConnectModal,
    detectedWallets,
    connectingWalletId,
    connectStage,
    connectError,
    clearError,
    connectDetectedWallet,
  } = useWallet()

  const copy = getWeb3Copy(locale)
  const [selectedFamily, setSelectedFamily] = useState<'all' | ChainFamily>('all')
  const [query, setQuery] = useState('')
  const [currentUrl, setCurrentUrl] = useState('https://enwords.com')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentUrl(window.location.href)
    }
  }, [modalOpen])

  useEffect(() => {
    if (!modalOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeConnectModal()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [modalOpen, closeConnectModal])

  const normalizedQuery = query.trim().toLowerCase()

  const filteredDetected = useMemo(() => {
    return detectedWallets.filter((w) => {
      if (selectedFamily !== 'all' && w.family !== selectedFamily) return false
      if (!normalizedQuery) return true
      return (
        w.name.toLowerCase().includes(normalizedQuery) ||
        w.badge.toLowerCase().includes(normalizedQuery) ||
        w.family.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [detectedWallets, selectedFamily, normalizedQuery])

  const filteredCatalog = useMemo(() => {
    const detectedNames = new Set(detectedWallets.map((w) => w.name.toLowerCase()))
    return WALLET_CATALOG.filter((w) => {
      if (selectedFamily !== 'all' && w.family !== selectedFamily) return false
      if (detectedNames.has(w.name.toLowerCase())) return false
      if (!normalizedQuery) return true
      return (
        w.name.toLowerCase().includes(normalizedQuery) ||
        w.badge.toLowerCase().includes(normalizedQuery) ||
        w.family.toLowerCase().includes(normalizedQuery)
      )
    })
  }, [detectedWallets, selectedFamily, normalizedQuery])

  if (!modalOpen) return null

  const stageText =
    connectStage === 'connecting'
      ? copy.connecting
      : connectStage === 'signing'
        ? copy.signing
        : connectStage === 'verifying'
          ? copy.verifying
          : null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="web3-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-[#120028]/80 backdrop-blur-md transition-opacity"
        onClick={closeConnectModal}
        aria-hidden="true"
      />

      <div className="ew-modal-panel relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-border/90 bg-gradient-to-b from-[#3b0470] via-[#2b0057] to-[#210044] shadow-[0_24px_80px_-12px_rgba(0,0,0,0.75)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-border/70 px-6 py-5">
          <div className="flex items-start gap-3.5">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary via-primary to-accent text-white shadow-lg shadow-primary/35">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 id="web3-modal-title" className="text-xl font-bold text-foreground">
                  {copy.modalTitle}
                </h2>
                <span className="rounded-full border border-accent/40 bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
                  {copy.allChainsLabel}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{copy.modalSubtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeConnectModal}
            aria-label={copy.close}
            className="grid size-9 shrink-0 place-items-center rounded-full border border-border/80 bg-card/70 text-muted-foreground transition hover:border-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        {/* Search + Chain Filter Pills */}
        <div className="border-b border-border/60 bg-surface-sunken/40 px-6 py-4">
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full rounded-2xl border border-border/80 bg-background/80 py-2.5 pr-4 pl-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none"
            />
          </div>

          <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedFamily('all')}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                selectedFamily === 'all'
                  ? 'border-accent bg-accent text-accent-foreground shadow-sm'
                  : 'border-border/70 bg-card/60 text-muted-foreground hover:border-accent/60 hover:text-foreground',
              )}
            >
              {copy.allChainsTab}
            </button>
            {CHAIN_FAMILIES.map((family) => {
              const active = selectedFamily === family.id
              return (
                <button
                  key={family.id}
                  type="button"
                  onClick={() => setSelectedFamily(family.id)}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                    active
                      ? 'border-accent bg-accent text-accent-foreground shadow-sm'
                      : 'border-border/70 bg-card/60 text-muted-foreground hover:border-accent/60 hover:text-foreground',
                  )}
                >
                  <span style={{ color: active ? '#240049' : family.color }}>
                    <ChainGlyph family={family.id} className="size-3.5" />
                  </span>
                  {family.shortLabel}
                </button>
              )
            })}
          </div>
        </div>

        {/* Status / Error Banner */}
        {(stageText || connectError) && (
          <div className="px-6 pt-4">
            {stageText && (
              <div className="flex items-center gap-3 rounded-2xl border border-accent/40 bg-accent/15 px-4 py-3 text-sm font-semibold text-accent">
                <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin" />
                <span>{stageText}</span>
              </div>
            )}
            {connectError && (
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-destructive/50 bg-destructive/15 px-4 py-3 text-sm text-foreground">
                <span>{connectError}</span>
                <button
                  type="button"
                  onClick={clearError}
                  className="shrink-0 text-xs font-semibold underline hover:text-accent"
                >
                  {copy.close}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Wallet Lists */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
          {/* Installed / Detected Wallets */}
          <section>
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                {copy.detectedSection}
              </h3>
              <span className="text-xs font-semibold text-success">
                {filteredDetected.length > 0 ? `${filteredDetected.length}` : ''}
              </span>
            </div>

            {filteredDetected.length > 0 ? (
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {filteredDetected.map((wallet) => {
                  const isBusy = connectingWalletId === wallet.id
                  const familyMeta = CHAIN_FAMILIES.find((f) => f.id === wallet.family)
                  return (
                    <li key={wallet.id}>
                      <button
                        type="button"
                        disabled={Boolean(connectingWalletId)}
                        onClick={() => void connectDetectedWallet(wallet)}
                        className="group flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card/85 p-3.5 text-left transition duration-150 hover:-translate-y-0.5 hover:border-accent hover:bg-surface-elevated disabled:opacity-60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {wallet.icon ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={wallet.icon}
                              alt=""
                              width={36}
                              height={36}
                              className="size-9 shrink-0 rounded-xl bg-background/60 object-contain p-1"
                            />
                          ) : (
                            <span
                              className="grid size-9 shrink-0 place-items-center rounded-xl border border-border/70 bg-background/70"
                              style={{ color: familyMeta?.color ?? '#F8C153' }}
                            >
                              <ChainGlyph family={wallet.family} className="size-5" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-foreground group-hover:text-accent">
                              {wallet.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{wallet.badge}</p>
                          </div>
                        </div>

                        {isBusy ? (
                          <Loader2 aria-hidden="true" className="size-4 shrink-0 animate-spin text-accent" />
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success/15 px-2.5 py-0.5 text-[11px] font-semibold text-success">
                            <CheckCircle2 aria-hidden="true" className="size-3" />
                            {copy.detectedBadge}
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            ) : (
              <p className="mt-3 rounded-2xl border border-dashed border-border/80 bg-surface-sunken/40 p-4 text-sm text-muted-foreground">
                {copy.noDetectedHint}
              </p>
            )}
          </section>

          {/* Popular Multi-Chain Wallets */}
          {filteredCatalog.length > 0 && (
            <section>
              <h3 className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                {copy.moreWalletsSection}
              </h3>
              <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {filteredCatalog.map((entry) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/45 p-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className="grid size-9 shrink-0 place-items-center rounded-xl border border-border/60 bg-background/60"
                        style={{ color: entry.accent }}
                      >
                        <ChainGlyph family={entry.family} className="size-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{entry.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{entry.badge}</p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {entry.mobileDeepLink ? (
                        <a
                          href={entry.mobileDeepLink(currentUrl)}
                          className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-background/60 px-2.5 py-1 text-xs font-semibold text-foreground transition hover:border-accent hover:text-accent"
                        >
                          <Smartphone aria-hidden="true" className="size-3" />
                          {copy.openInWalletApp}
                        </a>
                      ) : null}
                      <a
                        href={entry.installUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-full border border-border/70 px-2.5 py-1 text-xs font-semibold text-muted-foreground transition hover:border-accent hover:text-accent"
                      >
                        {copy.installWallet}
                        <ExternalLink aria-hidden="true" className="size-3" />
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Footer Security Note */}
        <div className="flex items-center gap-2.5 border-t border-border/70 bg-surface-sunken/60 px-6 py-3.5 text-xs text-muted-foreground">
          <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
          <span>{copy.securityNote}</span>
        </div>
      </div>
    </div>
  )
}
