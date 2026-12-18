import { avatarGradientFromAddress, type ChainFamily } from '@/lib/web3/chains'

export function ChainGlyph({ family, className = 'size-4' }: { family: ChainFamily; className?: string }) {
  switch (family) {
    case 'evm':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M12 2L5 12.2L12 16.3L19 12.2L12 2Z" fill="currentColor" fillOpacity="0.9" />
          <path d="M12 17.6L5 13.5L12 22L19 13.5L12 17.6Z" fill="currentColor" fillOpacity="0.65" />
        </svg>
      )
    case 'solana':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M5 6.5H17.5L19.5 4.5H7L5 6.5Z" fill="currentColor" />
          <path d="M5 13H17.5L19.5 11H7L5 13Z" fill="currentColor" fillOpacity="0.85" />
          <path d="M7 19.5H19.5L17.5 17.5H5L7 19.5Z" fill="currentColor" />
        </svg>
      )
    case 'tron':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M4.5 5.5L19.5 8.5L10.5 19.5L4.5 5.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10.5 19.5L12.5 10.5L19.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    default:
      return null
  }
}

export function WalletAvatar({
  address,
  size = 32,
  className = '',
}: {
  address: string
  size?: number
  className?: string
}) {
  const [c1, c2, c3] = avatarGradientFromAddress(address)
  const initial = address.replace(/^0x/i, '').slice(0, 2).toUpperCase() || 'W3'

  return (
    <span
      aria-hidden="true"
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-bold text-white shadow-inner ring-1 ring-white/25 ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 25% 25%, ${c2}, ${c1} 58%, ${c3})`,
        fontSize: Math.max(10, Math.round(size * 0.34)),
      }}
    >
      <span className="drop-shadow-sm">{initial}</span>
    </span>
  )
}
