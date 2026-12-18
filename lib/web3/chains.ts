export const SUPPORTED_LOGIN_CHAINS = ['evm', 'solana', 'tron'] as const

export type ChainFamily = (typeof SUPPORTED_LOGIN_CHAINS)[number]

export type ChainFamilyMeta = {
  id: ChainFamily
  label: string
  shortLabel: string
  color: string
  badgeBg: string
  description: {
    en: string
    zh: string
    'zh-hant': string
  }
}

export const CHAIN_FAMILIES: readonly ChainFamilyMeta[] = [
  {
    id: 'evm',
    label: 'EVM (All Chains)',
    shortLabel: 'EVM',
    color: '#627EEA',
    badgeBg: 'rgba(98, 126, 234, 0.16)',
    description: {
      en: 'Ethereum, Base, Arbitrum, Optimism, Polygon, BNB, Avalanche & any EVM chain',
      zh: '以太坊、Base、Arbitrum、Optimism、Polygon、BNB、Avalanche 及所有 EVM 链',
      'zh-hant': '以太坊、Base、Arbitrum、Optimism、Polygon、BNB、Avalanche 及所有 EVM 鏈',
    },
  },
  {
    id: 'solana',
    label: 'Solana',
    shortLabel: 'SOL',
    color: '#14F195',
    badgeBg: 'rgba(20, 241, 149, 0.14)',
    description: {
      en: 'Phantom, Solflare, Backpack, OKX Solana',
      zh: 'Phantom、Solflare、Backpack、OKX Solana',
      'zh-hant': 'Phantom、Solflare、Backpack、OKX Solana',
    },
  },
  {
    id: 'tron',
    label: 'TRON',
    shortLabel: 'TRX',
    color: '#FF060A',
    badgeBg: 'rgba(255, 6, 10, 0.16)',
    description: {
      en: 'TronLink, OKX TRON',
      zh: 'TronLink、OKX TRON',
      'zh-hant': 'TronLink、OKX TRON',
    },
  },
] as const

export type EvmChainConfig = {
  chainId: number
  chainHex: string
  name: string
  shortName: string
  color: string
  nativeCurrency: { name: string; symbol: string; decimals: number }
  rpcUrls: readonly string[]
  explorerUrl: string
}

export const EVM_CHAINS: readonly EvmChainConfig[] = [
  {
    chainId: 1,
    chainHex: '0x1',
    name: 'Ethereum',
    shortName: 'ETH',
    color: '#627EEA',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://eth.llamarpc.com'],
    explorerUrl: 'https://etherscan.io',
  },
  {
    chainId: 8453,
    chainHex: '0x2105',
    name: 'Base',
    shortName: 'BASE',
    color: '#0052FF',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://mainnet.base.org'],
    explorerUrl: 'https://basescan.org',
  },
  {
    chainId: 42161,
    chainHex: '0xa4b1',
    name: 'Arbitrum One',
    shortName: 'ARB',
    color: '#28A0F0',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://arb1.arbitrum.io/rpc'],
    explorerUrl: 'https://arbiscan.io',
  },
  {
    chainId: 10,
    chainHex: '0xa',
    name: 'OP Mainnet',
    shortName: 'OP',
    color: '#FF0420',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://mainnet.optimism.io'],
    explorerUrl: 'https://optimistic.etherscan.io',
  },
  {
    chainId: 137,
    chainHex: '0x89',
    name: 'Polygon',
    shortName: 'POL',
    color: '#8247E5',
    nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
    rpcUrls: ['https://polygon-rpc.com'],
    explorerUrl: 'https://polygonscan.com',
  },
  {
    chainId: 56,
    chainHex: '0x38',
    name: 'BNB Smart Chain',
    shortName: 'BNB',
    color: '#F3BA2F',
    nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
    rpcUrls: ['https://bsc-dataseed.binance.org'],
    explorerUrl: 'https://bscscan.com',
  },
  {
    chainId: 43114,
    chainHex: '0xa86a',
    name: 'Avalanche',
    shortName: 'AVAX',
    color: '#E84142',
    nativeCurrency: { name: 'AVAX', symbol: 'AVAX', decimals: 18 },
    rpcUrls: ['https://api.avax.network/ext/bc/C/rpc'],
    explorerUrl: 'https://snowtrace.io',
  },
  {
    chainId: 324,
    chainHex: '0x144',
    name: 'zkSync Era',
    shortName: 'ZK',
    color: '#8C8DFC',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://mainnet.era.zksync.io'],
    explorerUrl: 'https://explorer.zksync.io',
  },
  {
    chainId: 59144,
    chainHex: '0xe708',
    name: 'Linea',
    shortName: 'LINEA',
    color: '#61DFFF',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://rpc.linea.build'],
    explorerUrl: 'https://lineascan.build',
  },
  {
    chainId: 534352,
    chainHex: '0x82750',
    name: 'Scroll',
    shortName: 'SCROLL',
    color: '#FFEEDA',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://rpc.scroll.io'],
    explorerUrl: 'https://scrollscan.com',
  },
  {
    chainId: 81457,
    chainHex: '0x13e31',
    name: 'Blast',
    shortName: 'BLAST',
    color: '#FCFC03',
    nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
    rpcUrls: ['https://rpc.blast.io'],
    explorerUrl: 'https://blastscan.io',
  },
  {
    chainId: 5000,
    chainHex: '0x1388',
    name: 'Mantle',
    shortName: 'MNT',
    color: '#65B3AE',
    nativeCurrency: { name: 'MNT', symbol: 'MNT', decimals: 18 },
    rpcUrls: ['https://rpc.mantle.xyz'],
    explorerUrl: 'https://mantlescan.xyz',
  },
  {
    chainId: 250,
    chainHex: '0xfa',
    name: 'Fantom',
    shortName: 'FTM',
    color: '#1969FF',
    nativeCurrency: { name: 'FTM', symbol: 'FTM', decimals: 18 },
    rpcUrls: ['https://rpcapi.fantom.network'],
    explorerUrl: 'https://ftmscan.com',
  },
  {
    chainId: 100,
    chainHex: '0x64',
    name: 'Gnosis',
    shortName: 'GNO',
    color: '#04795B',
    nativeCurrency: { name: 'xDAI', symbol: 'xDAI', decimals: 18 },
    rpcUrls: ['https://rpc.gnosischain.com'],
    explorerUrl: 'https://gnosisscan.io',
  },
  {
    chainId: 25,
    chainHex: '0x19',
    name: 'Cronos',
    shortName: 'CRO',
    color: '#002D74',
    nativeCurrency: { name: 'CRO', symbol: 'CRO', decimals: 18 },
    rpcUrls: ['https://evm.cronos.org'],
    explorerUrl: 'https://explorer.cronos.org',
  },
] as const

const EVM_BY_ID = new Map<number, EvmChainConfig>(EVM_CHAINS.map((c) => [c.chainId, c]))

export function findEvmChain(chainId: number | string | null | undefined): EvmChainConfig | null {
  if (chainId === null || chainId === undefined) return null
  const num = typeof chainId === 'string' ? parseChainNumber(chainId) : chainId
  if (!num) return null
  return EVM_BY_ID.get(num) ?? null
}

export function parseChainNumber(raw: string | number | null | undefined): number | null {
  if (typeof raw === 'number') return Number.isFinite(raw) && raw > 0 ? raw : null
  if (!raw) return null
  const trimmed = raw.trim()
  if (trimmed.startsWith('eip155:')) {
    const n = Number(trimmed.slice(7))
    return Number.isFinite(n) && n > 0 ? n : null
  }
  if (trimmed.startsWith('0x') || trimmed.startsWith('0X')) {
    const n = Number.parseInt(trimmed, 16)
    return Number.isFinite(n) && n > 0 ? n : null
  }
  const n = Number(trimmed)
  return Number.isFinite(n) && n > 0 ? n : null
}

export function getChainFamilyMeta(family: ChainFamily): ChainFamilyMeta {
  return CHAIN_FAMILIES.find((f) => f.id === family) ?? CHAIN_FAMILIES[0]
}

export function resolveChainBadge(family: ChainFamily, chainId?: string | null, chainName?: string | null): {
  shortName: string
  fullName: string
  color: string
} {
  if (family === 'evm') {
    const evm = findEvmChain(chainId)
    if (evm) {
      return { shortName: evm.shortName, fullName: evm.name, color: evm.color }
    }
    const num = parseChainNumber(chainId)
    return {
      shortName: num ? `EVM #${num}` : 'EVM',
      fullName: chainName || (num ? `EVM Chain #${num}` : 'EVM Network'),
      color: '#627EEA',
    }
  }
  const meta = getChainFamilyMeta(family)
  return {
    shortName: meta.shortLabel,
    fullName: chainName || meta.label,
    color: meta.color,
  }
}

export function isValidChainIdForFamily(family: ChainFamily, chainId: string): boolean {
  const id = chainId.trim()
  switch (family) {
    case 'evm':
      return /^eip155:[1-9]\d*$/.test(id)
    case 'solana':
      return id === 'solana:mainnet'
    case 'tron':
      return id === 'tron:mainnet'
    default:
      return false
  }
}

export function normalizeAddress(family: ChainFamily, address: string): string {
  const trimmed = address.trim()
  if (family === 'evm') {
    return trimmed.toLowerCase()
  }
  return trimmed
}

export function walletProfileKey(family: ChainFamily, address: string): string {
  return `${family}:${normalizeAddress(family, address)}`
}

export function isValidAddress(family: ChainFamily, address: string): boolean {
  const a = address.trim()
  if (a.length < 16 || a.length > 128) return false
  switch (family) {
    case 'evm':
      return /^0x[0-9a-fA-F]{40}$/.test(a)
    case 'solana':
      return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(a)
    case 'tron':
      return /^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(a)
    default:
      return false
  }
}

export function formatShortAddress(address: string, head = 6, tail = 4): string {
  const a = address.trim()
  if (a.length <= head + tail + 3) return a
  return `${a.slice(0, head)}…${a.slice(-tail)}`
}

export function sanitizeDisplayName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 32)
}

export function avatarGradientFromAddress(address: string): [string, string, string] {
  const palettes: readonly [string, string, string][] = [
    ['#8A00F6', '#F8C153', '#FF6B81'],
    ['#0052FF', '#61DFFF', '#F8C153'],
    ['#14F195', '#8A00F6', '#4DA2FF'],
    ['#F7931A', '#FFDE8A', '#8A00F6'],
    ['#EC4899', '#8A00F6', '#F8C153'],
    ['#0098EA', '#4ADE80', '#AE52FF'],
    ['#F59E0B', '#EF4444', '#8A00F6'],
    ['#2DD4BF', '#627EEA', '#FFDE8A'],
  ]
  let hash = 0
  for (let i = 0; i < address.length; i += 1) {
    hash = (hash * 31 + address.charCodeAt(i)) >>> 0
  }
  return palettes[hash % palettes.length]
}

export type WalletCatalogEntry = {
  id: string
  name: string
  family: ChainFamily
  badge: string
  installUrl: string
  accent: string
  mobileDeepLink?: (url: string) => string
}

export const WALLET_CATALOG: readonly WalletCatalogEntry[] = [
  {
    id: 'metamask',
    name: 'MetaMask',
    family: 'evm',
    badge: 'EVM',
    installUrl: 'https://metamask.io/download/',
    accent: '#F6851B',
    mobileDeepLink: (url) => `https://metamask.app.link/dapp/${url.replace(/^https?:\/\//, '')}`,
  },
  {
    id: 'okx-evm',
    name: 'OKX Wallet',
    family: 'evm',
    badge: 'Multi-Chain',
    installUrl: 'https://www.okx.com/web3',
    accent: '#FFFFFF',
    mobileDeepLink: (url) => `okx://wallet/dapp/url?dappUrl=${encodeURIComponent(url)}`,
  },
  {
    id: 'rabby',
    name: 'Rabby Wallet',
    family: 'evm',
    badge: 'EVM',
    installUrl: 'https://rabby.io/',
    accent: '#8697FF',
  },
  {
    id: 'coinbase',
    name: 'Coinbase Wallet',
    family: 'evm',
    badge: 'EVM',
    installUrl: 'https://www.coinbase.com/wallet/downloads',
    accent: '#0052FF',
    mobileDeepLink: (url) => `https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(url)}`,
  },
  {
    id: 'trust',
    name: 'Trust Wallet',
    family: 'evm',
    badge: 'EVM',
    installUrl: 'https://trustwallet.com/browser-extension',
    accent: '#0500FF',
    mobileDeepLink: (url) => `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(url)}`,
  },
  {
    id: 'rainbow',
    name: 'Rainbow',
    family: 'evm',
    badge: 'EVM',
    installUrl: 'https://rainbow.me/extension',
    accent: '#FF494A',
  },
  {
    id: 'bitget',
    name: 'Bitget Wallet',
    family: 'evm',
    badge: 'Multi-Chain',
    installUrl: 'https://web3.bitget.com/',
    accent: '#00F0FF',
  },
  {
    id: 'phantom-sol',
    name: 'Phantom',
    family: 'solana',
    badge: 'Solana',
    installUrl: 'https://phantom.app/download',
    accent: '#AB9FF2',
    mobileDeepLink: (url) => `https://phantom.app/ul/browse/${encodeURIComponent(url)}`,
  },
  {
    id: 'solflare',
    name: 'Solflare',
    family: 'solana',
    badge: 'Solana',
    installUrl: 'https://solflare.com/download',
    accent: '#FC7226',
  },
  {
    id: 'backpack',
    name: 'Backpack',
    family: 'solana',
    badge: 'Solana',
    installUrl: 'https://backpack.app/download',
    accent: '#E33E3F',
  },
  {
    id: 'okx-sol',
    name: 'OKX Wallet (Solana)',
    family: 'solana',
    badge: 'Solana',
    installUrl: 'https://www.okx.com/web3',
    accent: '#FFFFFF',
  },
  {
    id: 'tronlink',
    name: 'TronLink',
    family: 'tron',
    badge: 'TRON',
    installUrl: 'https://www.tronlink.org/',
    accent: '#FF060A',
  },
] as const
