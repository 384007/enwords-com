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
    case 'bitcoin':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M10 7.5H13.2C14.5 7.5 15.3 8.2 15.3 9.3C15.3 10.4 14.5 11.2 13.2 11.2H10V7.5ZM10 11.2H13.7C15.1 11.2 16 12 16 13.3C16 14.6 15.1 15.5 13.7 15.5H10V11.2ZM11.5 6V7.5M13.5 6V7.5M11.5 15.5V17.5M13.5 15.5V17.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )
    case 'ton':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M5.2 6.5H18.8C19.6 6.5 20.1 7.4 19.7 8.1L12.8 19.4C12.4 20 11.6 20 11.2 19.4L4.3 8.1C3.9 7.4 4.4 6.5 5.2 6.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M12 6.5V19.5" stroke="currentColor" strokeWidth="1.6" />
        </svg>
      )
    case 'sui':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 3.5C12 3.5 17.5 9.8 17.5 14C17.5 17.3 15 20 12 20C9 20 6.5 17.3 6.5 14C6.5 9.8 12 3.5 12 3.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path d="M9.5 14.5C9.5 16 10.6 17 12 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'aptos':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path d="M6.5 9.5H17.5M5 12.5H19M7 15.5H17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )
    case 'tron':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M4.5 5.5L19.5 8.5L10.5 19.5L4.5 5.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M10.5 19.5L12.5 10.5L19.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      )
    case 'cosmos':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="2.2" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(30 12 12)" stroke="currentColor" strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(-30 12 12)" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      )
    case 'starknet':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
          <path d="M8 14.5C9.8 11 13.5 9 16.5 8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="8" cy="14.5" r="1.4" fill="currentColor" />
          <circle cx="16.5" cy="8.5" r="1.4" fill="currentColor" />
        </svg>
      )
    case 'polkadot':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="5.5" r="2" fill="currentColor" />
          <circle cx="12" cy="18.5" r="2" fill="currentColor" />
          <circle cx="6.2" cy="8.8" r="2" fill="currentColor" />
          <circle cx="17.8" cy="8.8" r="2" fill="currentColor" />
          <circle cx="6.2" cy="15.2" r="2" fill="currentColor" />
          <circle cx="17.8" cy="15.2" r="2" fill="currentColor" />
        </svg>
      )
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
