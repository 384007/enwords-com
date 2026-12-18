'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AuthUser } from '@/components/auth/auth-context'
import {
  parseChainNumber,
  resolveChainBadge,
  type ChainFamily,
  type EvmChainConfig,
} from '@/lib/web3/chains'
import { buildSignInMessage } from '@/lib/web3/verify'

export type WalletUser = AuthUser & {
  chainFamily: ChainFamily
}

export type ConnectStage = 'idle' | 'connecting' | 'signing' | 'verifying'

export type DetectedWallet = {
  id: string
  name: string
  family: ChainFamily
  badge: string
  icon?: string
  connectAndSign: (
    onStage: (stage: ConnectStage) => void,
    fetchNonce: () => Promise<{ nonce: string; issuedAt: string }>,
  ) => Promise<{
    address: string
    chainFamily: ChainFamily
    chainId: string
    chainName: string
    walletName: string
    message: string
    signature: string
    publicKey?: string
    evmProvider?: Eip1193Provider
  }>
}

type Eip1193Provider = {
  request: (args: { method: string; params?: unknown[] | Record<string, unknown> }) => Promise<unknown>
  on?: (event: string, listener: (...args: unknown[]) => void) => void
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void
  isMetaMask?: boolean
  isRabby?: boolean
  isOkxWallet?: boolean
  isCoinbaseWallet?: boolean
  isTrust?: boolean
  isRainbow?: boolean
  isBitKeep?: boolean
  isPhantom?: boolean
}

type Eip6963AnnounceEvent = CustomEvent<{
  info: { uuid: string; name: string; icon: string; rdns: string }
  provider: Eip1193Provider
}>

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'

function encodeBase58(bytes: Uint8Array): string {
  if (bytes.length === 0) return ''
  const digits = [0]
  for (let i = 0; i < bytes.length; i += 1) {
    let carry = bytes[i]
    for (let j = 0; j < digits.length; j += 1) {
      carry += digits[j] << 8
      digits[j] = carry % 58
      carry = (carry / 58) | 0
    }
    while (carry > 0) {
      digits.push(carry % 58)
      carry = (carry / 58) | 0
    }
  }
  let out = ''
  for (let i = 0; i < bytes.length && bytes[i] === 0; i += 1) {
    out += '1'
  }
  for (let i = digits.length - 1; i >= 0; i -= 1) {
    out += BASE58_ALPHABET[digits[i]]
  }
  return out
}

function bytesToHex(bytes: Uint8Array): string {
  let out = ''
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0')
  }
  return out
}

function utf8ToHex(str: string): string {
  return `0x${bytesToHex(new TextEncoder().encode(str))}`
}

function signatureToString(sig: unknown): string {
  if (typeof sig === 'string') return sig
  if (sig instanceof Uint8Array) return encodeBase58(sig)
  if (Array.isArray(sig)) return encodeBase58(new Uint8Array(sig))
  if (sig && typeof sig === 'object') {
    const obj = sig as Record<string, unknown>
    if (obj.signature) return signatureToString(obj.signature)
    if (obj.signedMessage) return signatureToString(obj.signedMessage)
    if (obj.result) return signatureToString(obj.result)
    return JSON.stringify(sig)
  }
  return ''
}

function inferEvmWalletName(provider: Eip1193Provider): string {
  if (provider.isRabby) return 'Rabby Wallet'
  if (provider.isOkxWallet) return 'OKX Wallet'
  if (provider.isCoinbaseWallet) return 'Coinbase Wallet'
  if (provider.isTrust) return 'Trust Wallet'
  if (provider.isRainbow) return 'Rainbow'
  if (provider.isBitKeep) return 'Bitget Wallet'
  if (provider.isPhantom) return 'Phantom (EVM)'
  if (provider.isMetaMask) return 'MetaMask'
  return 'Browser EVM Wallet'
}

function makeEvmDetectedWallet(id: string, name: string, provider: Eip1193Provider, icon?: string): DetectedWallet {
  return {
    id,
    name,
    family: 'evm',
    badge: 'EVM (All Chains)',
    icon,
    async connectAndSign(onStage, fetchNonce) {
      onStage('connecting')
      const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[]
      const address = accounts?.[0]
      if (!address) throw new Error('No EVM account selected')

      const rawChainId = (await provider.request({ method: 'eth_chainId' })) as string
      const chainNum = parseChainNumber(rawChainId) ?? 1
      const chainId = `eip155:${chainNum}`
      const resolved = resolveChainBadge('evm', chainId)

      const { nonce, issuedAt } = await fetchNonce()
      const message = buildSignInMessage({
        address,
        chainName: resolved.fullName,
        chainId,
        nonce,
        issuedAt,
      })

      onStage('signing')
      const hexMsg = utf8ToHex(message)
      let signature: string
      try {
        signature = (await provider.request({
          method: 'personal_sign',
          params: [hexMsg, address],
        })) as string
      } catch (err) {
        // Retry swapped parameter order for legacy injected providers
        const msg = err instanceof Error ? err.message.toLowerCase() : ''
        if (msg.includes('reject') || msg.includes('denied') || msg.includes('cancel')) {
          throw err
        }
        signature = (await provider.request({
          method: 'personal_sign',
          params: [address, hexMsg],
        })) as string
      }

      return {
        address,
        chainFamily: 'evm',
        chainId,
        chainName: resolved.fullName,
        walletName: name,
        message,
        signature,
        evmProvider: provider,
      }
    },
  }
}

type SolanaLike = {
  connect: () => Promise<{ publicKey?: { toString(): string } } | void>
  publicKey?: { toString(): string }
  signMessage: (message: Uint8Array, encoding?: string) => Promise<{ signature: Uint8Array } | Uint8Array>
  isPhantom?: boolean
  isSolflare?: boolean
  isBackpack?: boolean
}

function makeSolanaDetectedWallet(id: string, name: string, provider: SolanaLike): DetectedWallet {
  return {
    id,
    name,
    family: 'solana',
    badge: 'Solana',
    async connectAndSign(onStage, fetchNonce) {
      onStage('connecting')
      const res = await provider.connect()
      const address = (res && 'publicKey' in res ? res.publicKey?.toString() : undefined) ?? provider.publicKey?.toString()
      if (!address) throw new Error('No Solana account selected')

      const { nonce, issuedAt } = await fetchNonce()
      const message = buildSignInMessage({
        address,
        chainName: 'Solana',
        chainId: 'solana:mainnet',
        nonce,
        issuedAt,
      })

      onStage('signing')
      const signed = await provider.signMessage(new TextEncoder().encode(message), 'utf8')
      const sigBytes = signed instanceof Uint8Array ? signed : signed?.signature
      if (!sigBytes) throw new Error('Missing Solana signature')

      return {
        address,
        chainFamily: 'solana',
        chainId: 'solana:mainnet',
        chainName: 'Solana',
        walletName: name,
        message,
        signature: encodeBase58(sigBytes),
      }
    },
  }
}

function discoverNonEvmWallets(): DetectedWallet[] {
  if (typeof window === 'undefined') return []
  const w = window as unknown as Record<string, unknown>
  const list: DetectedWallet[] = []

  // Solana
  const phantomSol = (w.phantom as { solana?: SolanaLike } | undefined)?.solana
  if (phantomSol?.signMessage) list.push(makeSolanaDetectedWallet('detected-phantom-sol', 'Phantom (Solana)', phantomSol))

  const solflare = w.solflare as SolanaLike | undefined
  if (solflare?.signMessage) list.push(makeSolanaDetectedWallet('detected-solflare', 'Solflare', solflare))

  const backpack = w.backpack as SolanaLike | undefined
  if (backpack?.signMessage) list.push(makeSolanaDetectedWallet('detected-backpack', 'Backpack', backpack))

  const okx = w.okxwallet as Record<string, unknown> | undefined
  const okxSol = okx?.solana as SolanaLike | undefined
  if (okxSol?.signMessage) list.push(makeSolanaDetectedWallet('detected-okx-sol', 'OKX Wallet (Solana)', okxSol))

  const genericSol = w.solana as SolanaLike | undefined
  if (genericSol?.signMessage && !genericSol.isPhantom && !genericSol.isSolflare && !genericSol.isBackpack) {
    list.push(makeSolanaDetectedWallet('detected-solana', 'Solana Wallet', genericSol))
  }

  // Bitcoin
  const unisat = w.unisat as {
    requestAccounts?: () => Promise<string[]>
    signMessage?: (msg: string, type?: string) => Promise<string>
  } | undefined
  if (unisat?.requestAccounts && unisat?.signMessage) {
    list.push({
      id: 'detected-unisat',
      name: 'UniSat Wallet',
      family: 'bitcoin',
      badge: 'Bitcoin',
      async connectAndSign(onStage, fetchNonce) {
        onStage('connecting')
        const accounts = await unisat.requestAccounts!()
        const address = accounts?.[0]
        if (!address) throw new Error('No Bitcoin account selected')
        const { nonce, issuedAt } = await fetchNonce()
        const message = buildSignInMessage({ address, chainName: 'Bitcoin', chainId: 'bip122:mainnet', nonce, issuedAt })
        onStage('signing')
        const signature = await unisat.signMessage!(message, 'bip322-simple')
        return {
          address,
          chainFamily: 'bitcoin',
          chainId: 'bip122:mainnet',
          chainName: 'Bitcoin',
          walletName: 'UniSat Wallet',
          message,
          signature,
        }
      },
    })
  }

  const okxBtc = okx?.bitcoin as {
    connect?: () => Promise<{ address: string; publicKey?: string }>
    signMessage?: (msg: string, type?: string) => Promise<string>
  } | undefined
  if (okxBtc?.connect && okxBtc?.signMessage) {
    list.push({
      id: 'detected-okx-btc',
      name: 'OKX Wallet (Bitcoin)',
      family: 'bitcoin',
      badge: 'Bitcoin',
      async connectAndSign(onStage, fetchNonce) {
        onStage('connecting')
        const res = await okxBtc.connect!()
        const address = res?.address
        if (!address) throw new Error('No Bitcoin account selected')
        const { nonce, issuedAt } = await fetchNonce()
        const message = buildSignInMessage({ address, chainName: 'Bitcoin', chainId: 'bip122:mainnet', nonce, issuedAt })
        onStage('signing')
        const signature = await okxBtc.signMessage!(message, 'ecdsa')
        return {
          address,
          chainFamily: 'bitcoin',
          chainId: 'bip122:mainnet',
          chainName: 'Bitcoin',
          walletName: 'OKX Wallet (Bitcoin)',
          message,
          signature,
          publicKey: res.publicKey,
        }
      },
    })
  }

  const leather = w.LeatherProvider as {
    request?: (method: string, params?: Record<string, unknown>) => Promise<{ result?: Record<string, unknown> }>
  } | undefined
  if (leather?.request) {
    list.push({
      id: 'detected-leather',
      name: 'Leather',
      family: 'bitcoin',
      badge: 'Bitcoin',
      async connectAndSign(onStage, fetchNonce) {
        onStage('connecting')
        const addrRes = await leather.request!('getAddresses')
        const addresses = (addrRes?.result?.addresses ?? []) as Array<{ address: string; type?: string }>
        const address = addresses.find((a) => a.type === 'p2wpkh')?.address ?? addresses[0]?.address
        if (!address) throw new Error('No Bitcoin account selected')
        const { nonce, issuedAt } = await fetchNonce()
        const message = buildSignInMessage({ address, chainName: 'Bitcoin', chainId: 'bip122:mainnet', nonce, issuedAt })
        onStage('signing')
        const signRes = await leather.request!('signMessage', { message, paymentType: 'p2wpkh' })
        const signature = signatureToString(signRes?.result?.signature ?? signRes?.result)
        return {
          address,
          chainFamily: 'bitcoin',
          chainId: 'bip122:mainnet',
          chainName: 'Bitcoin',
          walletName: 'Leather',
          message,
          signature,
        }
      },
    })
  }

  // TON
  const tonProvider = (w.tonkeeper ?? w.openmask ?? okx?.ton ?? w.ton) as {
    send?: (method: string, params?: unknown[]) => Promise<unknown>
    account?: { address?: string }
  } | undefined
  if (tonProvider?.send) {
    const tonName = w.tonkeeper ? 'Tonkeeper' : w.openmask ? 'OpenMask' : okx?.ton ? 'OKX Wallet (TON)' : 'TON Wallet'
    list.push({
      id: 'detected-ton',
      name: tonName,
      family: 'ton',
      badge: 'TON',
      async connectAndSign(onStage, fetchNonce) {
        onStage('connecting')
        const accounts = (await tonProvider.send!('ton_requestAccounts')) as string[]
        const address = accounts?.[0] ?? tonProvider.account?.address
        if (!address) throw new Error('No TON account selected')
        const { nonce, issuedAt } = await fetchNonce()
        const message = buildSignInMessage({ address, chainName: 'TON', chainId: 'ton:mainnet', nonce, issuedAt })
        onStage('signing')
        const sigRes = await tonProvider.send!('ton_rawSign', [{ data: utf8ToHex(message) }])
        const signature = signatureToString(sigRes)
        return {
          address,
          chainFamily: 'ton',
          chainId: 'ton:mainnet',
          chainName: 'TON',
          walletName: tonName,
          message,
          signature,
        }
      },
    })
  }

  // Sui
  const suiProvider = (w.suiWallet ?? w.suiet ?? okx?.sui) as {
    requestPermissions?: () => Promise<boolean>
    getAccounts?: () => Promise<Array<{ address?: string } | string>>
    signPersonalMessage?: (args: { message: Uint8Array }) => Promise<{ signature: string }>
    signMessage?: (args: { message: Uint8Array }) => Promise<{ signature: string }>
  } | undefined
  if (suiProvider?.getAccounts) {
    const suiName = w.suiet ? 'Suiet' : okx?.sui ? 'OKX Wallet (Sui)' : 'Sui Wallet'
    list.push({
      id: 'detected-sui',
      name: suiName,
      family: 'sui',
      badge: 'Sui',
      async connectAndSign(onStage, fetchNonce) {
        onStage('connecting')
        if (suiProvider.requestPermissions) await suiProvider.requestPermissions()
        const accounts = await suiProvider.getAccounts!()
        const first = accounts?.[0]
        const address = typeof first === 'string' ? first : first?.address
        if (!address) throw new Error('No Sui account selected')
        const { nonce, issuedAt } = await fetchNonce()
        const message = buildSignInMessage({ address, chainName: 'Sui', chainId: 'sui:mainnet', nonce, issuedAt })
        onStage('signing')
        const bytes = new TextEncoder().encode(message)
        const signed = suiProvider.signPersonalMessage
          ? await suiProvider.signPersonalMessage({ message: bytes })
          : await suiProvider.signMessage!({ message: bytes })
        return {
          address,
          chainFamily: 'sui',
          chainId: 'sui:mainnet',
          chainName: 'Sui',
          walletName: suiName,
          message,
          signature: signatureToString(signed),
        }
      },
    })
  }

  // Aptos
  const aptosEntries: Array<{ id: string; name: string; provider: unknown }> = [
    { id: 'detected-petra', name: 'Petra Wallet', provider: w.aptos },
    { id: 'detected-martian', name: 'Martian', provider: w.martian },
    { id: 'detected-pontem', name: 'Pontem', provider: w.pontem },
    { id: 'detected-okx-aptos', name: 'OKX Wallet (Aptos)', provider: okx?.aptos },
  ]
  for (const item of aptosEntries) {
    const p = item.provider as {
      connect?: () => Promise<{ address: string; publicKey?: string }>
      signMessage?: (args: { message: string; nonce: string }) => Promise<{ signature: string }>
    } | undefined
    if (p?.connect && p?.signMessage) {
      list.push({
        id: item.id,
        name: item.name,
        family: 'aptos',
        badge: 'Aptos',
        async connectAndSign(onStage, fetchNonce) {
          onStage('connecting')
          const acc = await p.connect!()
          if (!acc?.address) throw new Error('No Aptos account selected')
          const { nonce, issuedAt } = await fetchNonce()
          const message = buildSignInMessage({
            address: acc.address,
            chainName: 'Aptos',
            chainId: 'aptos:mainnet',
            nonce,
            issuedAt,
          })
          onStage('signing')
          const signed = await p.signMessage!({ message, nonce })
          return {
            address: acc.address,
            chainFamily: 'aptos',
            chainId: 'aptos:mainnet',
            chainName: 'Aptos',
            walletName: item.name,
            message,
            signature: signatureToString(signed),
            publicKey: acc.publicKey,
          }
        },
      })
    }
  }

  // TRON
  const tronLink = (w.tronLink ?? okx?.tronLink) as {
    request?: (args: { method: string }) => Promise<{ code?: number }>
    tronWeb?: { defaultAddress?: { base58?: string }; trx?: { signMessageV2?: (msg: string) => Promise<string> } }
  } | undefined
  const tronWebFallback = w.tronWeb as {
    defaultAddress?: { base58?: string }
    trx?: { signMessageV2?: (msg: string) => Promise<string> }
  } | undefined
  if (tronLink || tronWebFallback?.trx?.signMessageV2) {
    const tronName = okx?.tronLink ? 'OKX Wallet (TRON)' : 'TronLink'
    list.push({
      id: 'detected-tron',
      name: tronName,
      family: 'tron',
      badge: 'TRON',
      async connectAndSign(onStage, fetchNonce) {
        onStage('connecting')
        if (tronLink?.request) {
          await tronLink.request({ method: 'tron_requestAccounts' })
        }
        const tw = tronLink?.tronWeb ?? (w.tronWeb as typeof tronWebFallback)
        const address = tw?.defaultAddress?.base58
        if (!address) throw new Error('Unlock TronLink and select an account')
        const { nonce, issuedAt } = await fetchNonce()
        const message = buildSignInMessage({ address, chainName: 'TRON', chainId: 'tron:mainnet', nonce, issuedAt })
        onStage('signing')
        const signature = await tw!.trx!.signMessageV2!(message)
        return {
          address,
          chainFamily: 'tron',
          chainId: 'tron:mainnet',
          chainName: 'TRON',
          walletName: tronName,
          message,
          signature,
        }
      },
    })
  }

  // Cosmos (Keplr / Leap)
  const cosmosWallets: Array<{ id: string; name: string; provider: unknown }> = [
    { id: 'detected-keplr', name: 'Keplr', provider: w.keplr },
    { id: 'detected-leap', name: 'Leap Cosmos', provider: w.leap },
  ]
  for (const item of cosmosWallets) {
    const cw = item.provider as {
      enable?: (chainId: string) => Promise<void>
      getKey?: (chainId: string) => Promise<{ bech32Address: string; pubKey?: Uint8Array }>
      signArbitrary?: (chainId: string, signer: string, data: string) => Promise<{ signature: string }>
    } | undefined
    if (cw?.enable && cw?.getKey && cw?.signArbitrary) {
      list.push({
        id: item.id,
        name: item.name,
        family: 'cosmos',
        badge: 'Cosmos',
        async connectAndSign(onStage, fetchNonce) {
          onStage('connecting')
          const chainId = 'cosmoshub-4'
          await cw.enable!(chainId)
          const key = await cw.getKey!(chainId)
          if (!key?.bech32Address) throw new Error('No Cosmos account selected')
          const { nonce, issuedAt } = await fetchNonce()
          const message = buildSignInMessage({
            address: key.bech32Address,
            chainName: 'Cosmos Hub',
            chainId,
            nonce,
            issuedAt,
          })
          onStage('signing')
          const signed = await cw.signArbitrary!(chainId, key.bech32Address, message)
          return {
            address: key.bech32Address,
            chainFamily: 'cosmos',
            chainId,
            chainName: 'Cosmos Hub',
            walletName: item.name,
            message,
            signature: signatureToString(signed),
          }
        },
      })
    }
  }

  // Starknet
  const starknetWallets: Array<{ id: string; name: string; provider: unknown }> = [
    { id: 'detected-argentx', name: 'Argent X', provider: w.starknet_argentX ?? w.starknet },
    { id: 'detected-braavos', name: 'Braavos', provider: w.starknet_braavos },
  ]
  for (const item of starknetWallets) {
    const sw = item.provider as {
      enable?: () => Promise<string[]>
      selectedAddress?: string
      account?: { signMessage?: (typedData: unknown) => Promise<unknown> }
    } | undefined
    if (sw?.enable && sw?.account?.signMessage) {
      list.push({
        id: item.id,
        name: item.name,
        family: 'starknet',
        badge: 'Starknet',
        async connectAndSign(onStage, fetchNonce) {
          onStage('connecting')
          const accounts = await sw.enable!()
          const address = accounts?.[0] ?? sw.selectedAddress
          if (!address) throw new Error('No Starknet account selected')
          const { nonce, issuedAt } = await fetchNonce()
          const message = buildSignInMessage({
            address,
            chainName: 'Starknet',
            chainId: 'starknet:mainnet',
            nonce,
            issuedAt,
          })
          onStage('signing')
          const signed = await sw.account!.signMessage!({
            domain: { name: 'EnWords', version: '1', chainId: 'SN_MAIN' },
            types: {
              StarkNetDomain: [
                { name: 'name', type: 'felt' },
                { name: 'version', type: 'felt' },
                { name: 'chainId', type: 'felt' },
              ],
              Login: [{ name: 'nonce', type: 'felt' }],
            },
            primaryType: 'Login',
            message: { nonce: `0x${nonce.slice(0, 30)}` },
          })
          return {
            address,
            chainFamily: 'starknet',
            chainId: 'starknet:mainnet',
            chainName: 'Starknet',
            walletName: item.name,
            message,
            signature: signatureToString(signed),
          }
        },
      })
    }
  }

  // Polkadot
  const injectedWeb3 = w.injectedWeb3 as Record<
    string,
    { enable?: (app: string) => Promise<{ accounts: { get: () => Promise<Array<{ address: string }>> }; signer: { signRaw?: (p: { address: string; data: string; type: string }) => Promise<{ signature: string }> } }> }
  > | undefined
  if (injectedWeb3 && typeof injectedWeb3 === 'object') {
    for (const [key, ext] of Object.entries(injectedWeb3)) {
      if (ext?.enable) {
        list.push({
          id: `detected-polkadot-${key}`,
          name: key === 'polkadot-js' ? 'Polkadot.js' : key.charAt(0).toUpperCase() + key.slice(1),
          family: 'polkadot',
          badge: 'Polkadot',
          async connectAndSign(onStage, fetchNonce) {
            onStage('connecting')
            const enabled = await ext.enable!('EnWords')
            const accounts = await enabled.accounts.get()
            const address = accounts?.[0]?.address
            if (!address) throw new Error('No Polkadot account selected')
            const { nonce, issuedAt } = await fetchNonce()
            const message = buildSignInMessage({
              address,
              chainName: 'Polkadot',
              chainId: 'polkadot:mainnet',
              nonce,
              issuedAt,
            })
            onStage('signing')
            const signed = await enabled.signer.signRaw!({ address, data: utf8ToHex(message), type: 'bytes' })
            return {
              address,
              chainFamily: 'polkadot',
              chainId: 'polkadot:mainnet',
              chainName: 'Polkadot',
              walletName: key,
              message,
              signature: signed.signature,
            }
          },
        })
      }
    }
  }

  return list
}

type WalletContextValue = {
  user: WalletUser | null
  loadingSession: boolean
  modalOpen: boolean
  openConnectModal: () => void
  closeConnectModal: () => void
  detectedWallets: DetectedWallet[]
  connectingWalletId: string | null
  connectStage: ConnectStage
  connectError: string | null
  clearError: () => void
  connectDetectedWallet: (wallet: DetectedWallet) => Promise<void>
  switchEvmChain: (chain: EvmChainConfig) => Promise<void>
  updateDisplayName: (displayName: string) => Promise<boolean>
  disconnect: () => Promise<void>
}

const WalletContext = createContext<WalletContextValue | null>(null)

export function WalletProvider({
  children,
  initialModalOpen = false,
  onSuccess,
  onRequestClose,
}: {
  children: ReactNode
  initialModalOpen?: boolean
  onSuccess?: (user: WalletUser) => void
  onRequestClose?: () => void
}) {
  const [user, setUser] = useState<WalletUser | null>(null)
  const [loadingSession, setLoadingSession] = useState(!initialModalOpen)
  const [modalOpen, setModalOpen] = useState(initialModalOpen)
  const [eip6963Wallets, setEip6963Wallets] = useState<DetectedWallet[]>([])
  const [nonEvmWallets, setNonEvmWallets] = useState<DetectedWallet[]>([])
  const [fallbackEvmWallet, setFallbackEvmWallet] = useState<DetectedWallet | null>(null)
  const [connectingWalletId, setConnectingWalletId] = useState<string | null>(null)
  const [connectStage, setConnectStage] = useState<ConnectStage>('idle')
  const [connectError, setConnectError] = useState<string | null>(null)
  const activeEvmProviderRef = useRef<Eip1193Provider | null>(null)

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/session', { cache: 'no-store' })
      if (res.ok) {
        const data = (await res.json()) as { user: WalletUser | null }
        setUser(data.user ?? null)
      }
    } catch {
      // Ignore transient session fetch errors.
    } finally {
      setLoadingSession(false)
    }
  }, [])

  useEffect(() => {
    if (initialModalOpen) return
    void refreshSession()
  }, [initialModalOpen, refreshSession])

  const scanProviders = useCallback(() => {
    if (typeof window === 'undefined') return
    setNonEvmWallets(discoverNonEvmWallets())
    const winEth = (window as unknown as { ethereum?: Eip1193Provider & { providers?: Eip1193Provider[] } }).ethereum
    if (winEth) {
      const primary = winEth.providers?.[0] ?? winEth
      const name = inferEvmWalletName(primary)
      setFallbackEvmWallet(makeEvmDetectedWallet('fallback-evm', name, primary))
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    const map = new Map<string, DetectedWallet>()

    const onAnnounce = (event: Event) => {
      const e = event as Eip6963AnnounceEvent
      if (!e.detail?.info || !e.detail?.provider) return
      const { info, provider } = e.detail
      map.set(info.rdns || info.uuid, makeEvmDetectedWallet(`eip6963-${info.rdns || info.uuid}`, info.name, provider, info.icon))
      setEip6963Wallets([...map.values()])
    }

    window.addEventListener('eip6963:announceProvider', onAnnounce)
    window.dispatchEvent(new Event('eip6963:requestProvider'))
    scanProviders()

    const timer = window.setTimeout(scanProviders, 450)
    return () => {
      window.removeEventListener('eip6963:announceProvider', onAnnounce)
      window.clearTimeout(timer)
    }
  }, [scanProviders])

  const detectedWallets = useMemo(() => {
    const evmList = eip6963Wallets.length > 0 ? eip6963Wallets : fallbackEvmWallet ? [fallbackEvmWallet] : []
    return [...evmList, ...nonEvmWallets]
  }, [eip6963Wallets, fallbackEvmWallet, nonEvmWallets])

  // Listen to live EVM chain changes when connected via EVM
  useEffect(() => {
    const provider = activeEvmProviderRef.current
    if (!provider?.on || !user || user.chainFamily !== 'evm') return

    const onChainChanged = async (hexChain: unknown) => {
      const chainNum = parseChainNumber(String(hexChain))
      if (!chainNum) return
      const nextChainId = `eip155:${chainNum}`
      const resolved = resolveChainBadge('evm', nextChainId)
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chainId: nextChainId, chainName: resolved.fullName }),
      })
      if (res.ok) {
        const data = (await res.json()) as { user: WalletUser }
        setUser(data.user)
      }
    }

    provider.on('chainChanged', onChainChanged)
    return () => {
      provider.removeListener?.('chainChanged', onChainChanged)
    }
  }, [user])

  const openConnectModal = useCallback(() => {
    setConnectError(null)
    scanProviders()
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('eip6963:requestProvider'))
    }
    setModalOpen(true)
  }, [scanProviders])

  const closeConnectModal = useCallback(() => {
    if (connectingWalletId) return
    setModalOpen(false)
    setConnectError(null)
    onRequestClose?.()
  }, [connectingWalletId, onRequestClose])

  const connectDetectedWallet = useCallback(async (wallet: DetectedWallet) => {
    setConnectError(null)
    setConnectingWalletId(wallet.id)
    setConnectStage('connecting')

    try {
      const fetchNonce = async () => {
        const res = await fetch('/api/auth/nonce', { method: 'POST', cache: 'no-store' })
        if (!res.ok) throw new Error('Unable to initialize login challenge')
        return (await res.json()) as { nonce: string; issuedAt: string }
      }

      const signed = await wallet.connectAndSign(setConnectStage, fetchNonce)
      setConnectStage('verifying')

      const verifyRes = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: signed.address,
          chainFamily: signed.chainFamily,
          chainId: signed.chainId,
          chainName: signed.chainName,
          walletName: signed.walletName,
          message: signed.message,
          signature: signed.signature,
          publicKey: signed.publicKey,
        }),
      })

      const data = (await verifyRes.json()) as { user?: WalletUser; error?: string }
      if (!verifyRes.ok || !data.user) {
        throw new Error(data.error || 'Wallet verification failed')
      }

      if (signed.evmProvider) {
        activeEvmProviderRef.current = signed.evmProvider
      }
      setUser(data.user)
      setModalOpen(false)
      onSuccess?.(data.user)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Wallet connection canceled'
      setConnectError(msg)
    } finally {
      setConnectingWalletId(null)
      setConnectStage('idle')
    }
  }, [onSuccess])

  const switchEvmChain = useCallback(
    async (chain: EvmChainConfig) => {
      if (!user || user.chainFamily !== 'evm') return
      const provider =
        activeEvmProviderRef.current ??
        (typeof window !== 'undefined'
          ? (window as unknown as { ethereum?: Eip1193Provider }).ethereum
          : undefined)
      if (!provider) return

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

      const nextChainId = `eip155:${chain.chainId}`
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chainId: nextChainId, chainName: chain.name }),
      })
      if (res.ok) {
        const data = (await res.json()) as { user: WalletUser }
        setUser(data.user)
      }
    },
    [user],
  )

  const updateDisplayName = useCallback(async (displayName: string) => {
    const res = await fetch('/api/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName }),
    })
    if (!res.ok) return false
    const data = (await res.json()) as { user: WalletUser }
    setUser(data.user)
    return true
  }, [])

  const disconnect = useCallback(async () => {
    await fetch('/api/auth/session', { method: 'DELETE' })
    activeEvmProviderRef.current = null
    setUser(null)
  }, [])

  const value = useMemo<WalletContextValue>(
    () => ({
      user,
      loadingSession,
      modalOpen,
      openConnectModal,
      closeConnectModal,
      detectedWallets,
      connectingWalletId,
      connectStage,
      connectError,
      clearError: () => setConnectError(null),
      connectDetectedWallet,
      switchEvmChain,
      updateDisplayName,
      disconnect,
    }),
    [
      user,
      loadingSession,
      modalOpen,
      openConnectModal,
      closeConnectModal,
      detectedWallets,
      connectingWalletId,
      connectStage,
      connectError,
      connectDetectedWallet,
      switchEvmChain,
      updateDisplayName,
      disconnect,
    ],
  )

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>
}

export function useWallet() {
  const ctx = useContext(WalletContext)
  if (!ctx) {
    throw new Error('useWallet must be used within WalletProvider')
  }
  return ctx
}
