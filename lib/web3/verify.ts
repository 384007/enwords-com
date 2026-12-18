import { isValidAddress, isValidChainIdForFamily, normalizeAddress, type ChainFamily } from './chains'

// ---------------------------------------------------------------------------
// Keccak-256 (Ethereum / TIP-191 standard, padding 0x01)
// ---------------------------------------------------------------------------

const KECCAK_ROUNDS = 24
const RC_HI = [
  0x00000000, 0x00000000, 0x80000000, 0x80000000, 0x00000000, 0x00000000,
  0x80000000, 0x80000000, 0x00000000, 0x00000000, 0x00000000, 0x00000000,
  0x00000000, 0x80000000, 0x80000000, 0x80000000, 0x80000000, 0x80000000,
  0x00000000, 0x80000000, 0x80000000, 0x80000000, 0x00000000, 0x80000000,
]
const RC_LO = [
  0x00000001, 0x00008082, 0x0000808a, 0x80008000, 0x0000808b, 0x80000001,
  0x80008081, 0x00008009, 0x0000008a, 0x00000088, 0x80008009, 0x8000000a,
  0x8000808b, 0x0000008b, 0x00008089, 0x00008003, 0x00008002, 0x00000080,
  0x0000800a, 0x8000000a, 0x80008081, 0x00008080, 0x80000001, 0x80008008,
]
const ROTC = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 2, 14, 27, 41, 56, 8, 25, 43, 62, 18, 39, 61, 20, 44]
const PILN = [10, 7, 11, 17, 18, 3, 5, 16, 8, 21, 24, 4, 15, 23, 19, 13, 12, 2, 20, 14, 22, 9, 6, 1]

function keccakF1600(sHi: Int32Array, sLo: Int32Array) {
  const bcHi = new Int32Array(5)
  const bcLo = new Int32Array(5)
  for (let round = 0; round < KECCAK_ROUNDS; round += 1) {
    // Theta
    for (let i = 0; i < 5; i += 1) {
      bcHi[i] = sHi[i] ^ sHi[i + 5] ^ sHi[i + 10] ^ sHi[i + 15] ^ sHi[i + 20]
      bcLo[i] = sLo[i] ^ sLo[i + 5] ^ sLo[i + 10] ^ sLo[i + 15] ^ sLo[i + 20]
    }
    for (let i = 0; i < 5; i += 1) {
      const prev = (i + 4) % 5
      const next = (i + 1) % 5
      const tHi = bcHi[prev] ^ ((bcHi[next] << 1) | (bcLo[next] >>> 31))
      const tLo = bcLo[prev] ^ ((bcLo[next] << 1) | (bcHi[next] >>> 31))
      for (let j = 0; j < 25; j += 5) {
        sHi[j + i] ^= tHi
        sLo[j + i] ^= tLo
      }
    }
    // Rho + Pi
    let tHi = sHi[1]
    let tLo = sLo[1]
    for (let i = 0; i < 24; i += 1) {
      const j = PILN[i]
      const nHi = sHi[j]
      const nLo = sLo[j]
      const r = ROTC[i]
      if (r < 32) {
        sHi[j] = (tHi << r) | (tLo >>> (32 - r))
        sLo[j] = (tLo << r) | (tHi >>> (32 - r))
      } else {
        const s = r - 32
        sHi[j] = (tLo << s) | (tHi >>> (32 - s))
        sLo[j] = (tHi << s) | (tLo >>> (32 - s))
      }
      tHi = nHi
      tLo = nLo
    }
    // Chi
    for (let j = 0; j < 25; j += 5) {
      for (let i = 0; i < 5; i += 1) {
        bcHi[i] = sHi[j + i]
        bcLo[i] = sLo[j + i]
      }
      for (let i = 0; i < 5; i += 1) {
        const i1 = (i + 1) % 5
        const i2 = (i + 2) % 5
        sHi[j + i] ^= ~bcHi[i1] & bcHi[i2]
        sLo[j + i] ^= ~bcLo[i1] & bcLo[i2]
      }
    }
    // Iota
    sHi[0] ^= RC_HI[round]
    sLo[0] ^= RC_LO[round]
  }
}

export function keccak256(data: Uint8Array): Uint8Array {
  const rateBytes = 136 // 1088 bits for Keccak-256
  const padLen = rateBytes - (data.length % rateBytes)
  const padded = new Uint8Array(data.length + padLen)
  padded.set(data)
  padded[data.length] = 0x01
  padded[padded.length - 1] |= 0x80

  const sHi = new Int32Array(25)
  const sLo = new Int32Array(25)

  for (let offset = 0; offset < padded.length; offset += rateBytes) {
    for (let i = 0; i < rateBytes / 8; i += 1) {
      const p = offset + i * 8
      const lo = padded[p] | (padded[p + 1] << 8) | (padded[p + 2] << 16) | (padded[p + 3] << 24)
      const hi = padded[p + 4] | (padded[p + 5] << 8) | (padded[p + 6] << 16) | (padded[p + 7] << 24)
      sLo[i] ^= lo
      sHi[i] ^= hi
    }
    keccakF1600(sHi, sLo)
  }

  const out = new Uint8Array(32)
  for (let i = 0; i < 4; i += 1) {
    const lo = sLo[i]
    const hi = sHi[i]
    const o = i * 8
    out[o] = lo & 0xff
    out[o + 1] = (lo >>> 8) & 0xff
    out[o + 2] = (lo >>> 16) & 0xff
    out[o + 3] = (lo >>> 24) & 0xff
    out[o + 4] = hi & 0xff
    out[o + 5] = (hi >>> 8) & 0xff
    out[o + 6] = (hi >>> 16) & 0xff
    out[o + 7] = (hi >>> 24) & 0xff
  }
  return out
}

// ---------------------------------------------------------------------------
// secp256k1 Public Key Recovery (EIP-191 & TIP-191)
// ---------------------------------------------------------------------------

const SECP_P = BigInt('0xfffffffffffffffffffffffffffffffffffffffffffffffffffffffefffffc2f')
const SECP_N = BigInt('0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141')
const SECP_GX = BigInt('0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798')
const SECP_GY = BigInt('0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8')
const ZERO = BigInt(0)
const ONE = BigInt(1)
const TWO = BigInt(2)
const THREE = BigInt(3)

function mod(a: bigint, m: bigint): bigint {
  const r = a % m
  return r >= ZERO ? r : r + m
}

function modPow(base: bigint, exp: bigint, m: bigint): bigint {
  let result = ONE
  let b = mod(base, m)
  let e = exp
  while (e > ZERO) {
    if ((e & ONE) === ONE) result = mod(result * b, m)
    b = mod(b * b, m)
    e >>= ONE
  }
  return result
}

function modInv(a: bigint, m: bigint): bigint {
  return modPow(a, m - TWO, m)
}

type AffinePoint = { x: bigint; y: bigint } | null

function pointAdd(p1: AffinePoint, p2: AffinePoint): AffinePoint {
  if (!p1) return p2
  if (!p2) return p1
  if (p1.x === p2.x) {
    if (p1.y !== p2.y || p1.y === ZERO) return null
    const lam = mod(THREE * p1.x * p1.x * modInv(TWO * p1.y, SECP_P), SECP_P)
    const x3 = mod(lam * lam - TWO * p1.x, SECP_P)
    const y3 = mod(lam * (p1.x - x3) - p1.y, SECP_P)
    return { x: x3, y: y3 }
  }
  const lam = mod((p2.y - p1.y) * modInv(p2.x - p1.x, SECP_P), SECP_P)
  const x3 = mod(lam * lam - p1.x - p2.x, SECP_P)
  const y3 = mod(lam * (p1.x - x3) - p1.y, SECP_P)
  return { x: x3, y: y3 }
}

function pointMul(k: bigint, p: AffinePoint): AffinePoint {
  let res: AffinePoint = null
  let addend: AffinePoint = p
  let scalar = mod(k, SECP_N)
  while (scalar > ZERO) {
    if ((scalar & ONE) === ONE) res = pointAdd(res, addend)
    addend = pointAdd(addend, addend)
    scalar >>= ONE
  }
  return res
}

function bigIntToBytes32(n: bigint): Uint8Array {
  const hex = n.toString(16).padStart(64, '0')
  return hexToBytes(hex)
}

function bytesToBigInt(bytes: Uint8Array): bigint {
  return BigInt(`0x${bytesToHex(bytes) || '0'}`)
}

function recoverSecp256k1UncompressedKey(hash32: Uint8Array, signatureHex: string): Uint8Array | null {
  const clean = signatureHex.startsWith('0x') || signatureHex.startsWith('0X') ? signatureHex.slice(2) : signatureHex
  if (!/^[0-9a-fA-F]+$/.test(clean) || (clean.length !== 130 && clean.length !== 128)) {
    return null
  }
  const r = BigInt(`0x${clean.slice(0, 64)}`)
  let s = BigInt(`0x${clean.slice(64, 128)}`)
  let recId: number
  if (clean.length === 130) {
    const vByte = Number.parseInt(clean.slice(128, 130), 16)
    if (vByte === 27 || vByte === 28) recId = vByte - 27
    else if (vByte === 0 || vByte === 1) recId = vByte
    else recId = (vByte - 35) % 2
    if (recId < 0 || recId > 1) return null
  } else {
    // EIP-2098 compact signature: high bit of s encodes yParity
    const bit = BigInt(1) << BigInt(255)
    recId = (s & bit) !== ZERO ? 1 : 0
    s = s & (bit - ONE)
  }

  if (r <= ZERO || r >= SECP_N || s <= ZERO || s >= SECP_N) return null

  const x = r
  if (x >= SECP_P) return null
  const ySq = mod(x * x * x + BigInt(7), SECP_P)
  const yRoot = modPow(ySq, (SECP_P + ONE) / BigInt(4), SECP_P)
  if (mod(yRoot * yRoot, SECP_P) !== ySq) return null

  const isOdd = (yRoot & ONE) === ONE
  const y = (recId === 1) === isOdd ? yRoot : SECP_P - yRoot
  const R: AffinePoint = { x, y }

  const e = bytesToBigInt(hash32)
  const rInv = modInv(r, SECP_N)
  const u1 = mod(-e * rInv, SECP_N)
  const u2 = mod(s * rInv, SECP_N)

  const G: AffinePoint = { x: SECP_GX, y: SECP_GY }
  const Q = pointAdd(pointMul(u1, G), pointMul(u2, R))
  if (!Q) return null

  const out = new Uint8Array(64)
  out.set(bigIntToBytes32(Q.x), 0)
  out.set(bigIntToBytes32(Q.y), 32)
  return out
}

// ---------------------------------------------------------------------------
// Hex / Base58 / Base64 helpers
// ---------------------------------------------------------------------------

export function hexToBytes(hex: string): Uint8Array {
  const clean = hex.startsWith('0x') || hex.startsWith('0X') ? hex.slice(2) : hex
  const out = new Uint8Array(clean.length / 2)
  for (let i = 0; i < out.length; i += 1) {
    out[i] = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16)
  }
  return out
}

export function bytesToHex(bytes: Uint8Array): string {
  let out = ''
  for (let i = 0; i < bytes.length; i += 1) {
    out += bytes[i].toString(16).padStart(2, '0')
  }
  return out
}

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
const BASE58_MAP = new Map<string, number>([...BASE58_ALPHABET].map((c, i) => [c, i]))

export function decodeBase58(input: string): Uint8Array | null {
  if (!input) return null
  const bytes = [0]
  for (let i = 0; i < input.length; i += 1) {
    const val = BASE58_MAP.get(input[i])
    if (val === undefined) return null
    let carry = val
    for (let j = 0; j < bytes.length; j += 1) {
      carry += bytes[j] * 58
      bytes[j] = carry & 0xff
      carry >>= 8
    }
    while (carry > 0) {
      bytes.push(carry & 0xff)
      carry >>= 8
    }
  }
  let leadingZeros = 0
  while (leadingZeros < input.length && input[leadingZeros] === '1') {
    leadingZeros += 1
  }
  const out = new Uint8Array(leadingZeros + bytes.length)
  for (let i = 0; i < bytes.length; i += 1) {
    out[out.length - 1 - i] = bytes[i]
  }
  return out
}

export function base64UrlEncode(data: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < data.length; i += 1) {
    binary += String.fromCharCode(data[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function base64UrlDecode(str: string): Uint8Array | null {
  try {
    const padded = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4)
    const binary = atob(padded)
    const out = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i += 1) {
      out[i] = binary.charCodeAt(i)
    }
    return out
  } catch {
    return null
  }
}

function decodeSignature64Bytes(input: string): Uint8Array | null {
  const trimmed = input.trim()
  if (/^(0x)?[0-9a-fA-F]{128}$/.test(trimmed)) {
    return hexToBytes(trimmed)
  }
  const b58 = decodeBase58(trimmed)
  if (b58?.length === 64) {
    return b58
  }
  if (/^[A-Za-z0-9+/=_-]+$/.test(trimmed) && trimmed.length >= 64) {
    const b64 = base64UrlDecode(trimmed)
    if (b64?.length === 64) return b64
  }
  return null
}

async function hasValidTronChecksum(decodedAddr: Uint8Array): Promise<boolean> {
  if (decodedAddr.length !== 25 || decodedAddr[0] !== 0x41) return false
  const payload = decodedAddr.slice(0, 21)
  const h1 = new Uint8Array(await crypto.subtle.digest('SHA-256', toArrayBuffer(payload)))
  const h2 = new Uint8Array(await crypto.subtle.digest('SHA-256', toArrayBuffer(h1)))
  for (let i = 0; i < 4; i += 1) {
    if (h2[i] !== decodedAddr[21 + i]) return false
  }
  return true
}

// ---------------------------------------------------------------------------
// Chain-specific Signature Verification
// ---------------------------------------------------------------------------

export function verifyEvmPersonalSign(address: string, message: string, signatureHex: string): boolean {
  const msgBytes = new TextEncoder().encode(message)
  const prefix = new TextEncoder().encode(`\x19Ethereum Signed Message:\n${msgBytes.length}`)
  const payload = new Uint8Array(prefix.length + msgBytes.length)
  payload.set(prefix, 0)
  payload.set(msgBytes, prefix.length)
  const hash = keccak256(payload)
  const pubKey = recoverSecp256k1UncompressedKey(hash, signatureHex)
  if (!pubKey) return false
  const pubHash = keccak256(pubKey)
  const recovered = `0x${bytesToHex(pubHash.slice(12))}`.toLowerCase()
  return recovered === address.trim().toLowerCase()
}

export async function verifyTronTip191(address: string, message: string, signatureHex: string): Promise<boolean> {
  const decodedAddr = decodeBase58(address.trim())
  if (!decodedAddr || !(await hasValidTronChecksum(decodedAddr))) return false
  const msgBytes = new TextEncoder().encode(message)
  const prefix = new TextEncoder().encode(`\x19TRON Signed Message:\n${msgBytes.length}`)
  const payload = new Uint8Array(prefix.length + msgBytes.length)
  payload.set(prefix, 0)
  payload.set(msgBytes, prefix.length)
  const hash = keccak256(payload)
  const pubKey = recoverSecp256k1UncompressedKey(hash, signatureHex)
  if (!pubKey) return false
  const pubHash = keccak256(pubKey)
  const recovered20 = pubHash.slice(12)
  for (let i = 0; i < 20; i += 1) {
    if (recovered20[i] !== decodedAddr[i + 1]) return false
  }
  return true
}

export async function verifyEd25519Message(
  publicKeyRaw: Uint8Array,
  message: string,
  signatureRaw: Uint8Array,
): Promise<boolean> {
  if (publicKeyRaw.length !== 32 || signatureRaw.length !== 64) return false
  try {
    const key = await crypto.subtle.importKey('raw', toArrayBuffer(publicKeyRaw), { name: 'Ed25519' }, false, [
      'verify',
    ])
    const msgBytes = new TextEncoder().encode(message)
    return await crypto.subtle.verify('Ed25519', key, toArrayBuffer(signatureRaw), toArrayBuffer(msgBytes))
  } catch {
    return false
  }
}

function toArrayBuffer(u8: Uint8Array): ArrayBuffer {
  return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer
}

export async function verifyWalletLoginSignature(input: {
  chainFamily: ChainFamily
  address: string
  message: string
  signature: string
  publicKey?: string
}): Promise<{ ok: boolean; verifiedMode: 'cryptographic'; reason?: string }> {
  const { chainFamily, address, message, signature } = input
  if (!isValidAddress(chainFamily, address)) {
    return { ok: false, verifiedMode: 'cryptographic', reason: 'Invalid wallet address format' }
  }
  if (!signature || signature.trim().length < 16) {
    return { ok: false, verifiedMode: 'cryptographic', reason: 'Missing wallet signature' }
  }

  if (chainFamily === 'evm') {
    const ok = verifyEvmPersonalSign(address, message, signature)
    return {
      ok,
      verifiedMode: 'cryptographic',
      reason: ok ? undefined : 'EVM signature does not match address',
    }
  }

  if (chainFamily === 'tron') {
    const decodedAddr = decodeBase58(address.trim())
    if (!decodedAddr || !(await hasValidTronChecksum(decodedAddr))) {
      return { ok: false, verifiedMode: 'cryptographic', reason: 'Invalid TRON address checksum' }
    }
    const ok = await verifyTronTip191(address, message, signature)
    if (ok) return { ok: true, verifiedMode: 'cryptographic' }
    // Fallback if wallet used standard EIP-191 prefix without TIP-191
    const evmHex = `0x${bytesToHex(decodedAddr.slice(1, 21))}`
    if (verifyEvmPersonalSign(evmHex, message, signature)) {
      return { ok: true, verifiedMode: 'cryptographic' }
    }
    return { ok: false, verifiedMode: 'cryptographic', reason: 'TRON signature verification failed' }
  }

  if (chainFamily === 'solana') {
    const pubBytes = decodeBase58(address.trim())
    const sigBytes = decodeSignature64Bytes(signature)
    if (!pubBytes || pubBytes.length !== 32 || !sigBytes) {
      return { ok: false, verifiedMode: 'cryptographic', reason: 'Invalid Solana address or signature encoding' }
    }
    const ok = await verifyEd25519Message(pubBytes, message, sigBytes)
    return {
      ok,
      verifiedMode: 'cryptographic',
      reason: ok ? undefined : 'Solana Ed25519 signature verification failed',
    }
  }

  return {
    ok: false,
    verifiedMode: 'cryptographic',
    reason: 'Unsupported chain family for server-side verification',
  }
}

export type NonceTokenPayload = {
  nonce: string
  iat: number
  exp: number
}

export type SessionTokenPayload = {
  address: string
  normalizedAddress: string
  chainFamily: ChainFamily
  chainId: string
  chainName: string
  walletName: string
  iat: number
  exp: number
}

export const SIGN_IN_DOMAIN = 'enwords.com'
export const SIGN_IN_URI = 'https://enwords.com'
export const SIGN_IN_MAX_AGE_MS = 10 * 60 * 1000

export function buildSignInMessage(params: {
  address: string
  chainName: string
  chainId: string
  nonce: string
  issuedAt: string
  domain?: string
  uri?: string
}): string {
  return [
    'Welcome to EnWords!',
    '',
    'Sign this message to verify wallet ownership and join word discussions.',
    'This signature is free and does not send any blockchain transaction.',
    '',
    `Domain: ${params.domain ?? SIGN_IN_DOMAIN}`,
    `URI: ${params.uri ?? SIGN_IN_URI}`,
    `Address: ${params.address}`,
    `Network: ${params.chainName} (${params.chainId})`,
    `Nonce: ${params.nonce}`,
    `Issued At: ${params.issuedAt}`,
  ].join('\n')
}

export function validateSignInMessageClaims(input: {
  message: string
  expectedAddress: string
  expectedChainFamily?: ChainFamily
  expectedChainId?: string
  expectedNonce: string
  nowMs?: number
}): { ok: boolean; reason?: string } {
  if (input.expectedChainFamily && input.expectedChainId) {
    if (!isValidChainIdForFamily(input.expectedChainFamily, input.expectedChainId)) {
      return { ok: false, reason: 'Invalid chainId for chain family' }
    }
  }

  const fields = new Map<string, string>()
  const trackedKeys = new Set(['Domain', 'URI', 'Address', 'Network', 'Nonce', 'Issued At'])

  for (const rawLine of input.message.split(/\r?\n/)) {
    const colonIdx = rawLine.indexOf(':')
    if (colonIdx <= 0) continue
    const key = rawLine.slice(0, colonIdx).trim()
    if (!trackedKeys.has(key)) continue
    if (fields.has(key)) {
      return { ok: false, reason: `Duplicate ${key} field in sign-in message` }
    }
    fields.set(key, rawLine.slice(colonIdx + 1).trim())
  }

  const domain = fields.get('Domain')
  if (domain !== SIGN_IN_DOMAIN) {
    return { ok: false, reason: 'Invalid sign-in domain' }
  }

  const rawUri = fields.get('URI')
  if (!rawUri) {
    return { ok: false, reason: 'Missing sign-in URI' }
  }
  try {
    const parsedUri = new URL(rawUri)
    const host = parsedUri.hostname.toLowerCase()
    if (parsedUri.protocol !== 'https:' || (host !== SIGN_IN_DOMAIN && !host.endsWith(`.${SIGN_IN_DOMAIN}`))) {
      return { ok: false, reason: 'Invalid sign-in URI' }
    }
  } catch {
    return { ok: false, reason: 'Malformed sign-in URI' }
  }

  const msgAddress = fields.get('Address')
  const expectedAddr = input.expectedAddress.trim()
  const addrMatches = expectedAddr.startsWith('0x')
    ? msgAddress?.toLowerCase() === expectedAddr.toLowerCase()
    : msgAddress === expectedAddr
  if (!msgAddress || !addrMatches) {
    return { ok: false, reason: 'Sign-in address mismatch' }
  }

  if (input.expectedChainId) {
    const network = fields.get('Network')
    const netMatch = network?.match(/^.+\(([^()]+)\)$/)
    if (!netMatch || netMatch[1].trim() !== input.expectedChainId.trim()) {
      return { ok: false, reason: 'Sign-in chainId mismatch' }
    }
  }

  const nonce = fields.get('Nonce')
  if (!nonce || nonce !== input.expectedNonce) {
    return { ok: false, reason: 'Sign-in nonce mismatch' }
  }

  const issuedAt = fields.get('Issued At')
  const issuedAtMs = issuedAt ? Date.parse(issuedAt) : Number.NaN
  const now = input.nowMs ?? Date.now()
  if (!Number.isFinite(issuedAtMs)) {
    return { ok: false, reason: 'Missing or invalid Issued At timestamp' }
  }
  if (issuedAtMs > now + 60_000 || now - issuedAtMs > SIGN_IN_MAX_AGE_MS) {
    return { ok: false, reason: 'Sign-in message expired (Issued At outside 10-minute window)' }
  }

  return { ok: true }
}

export function makeSessionPayload(input: {
  address: string
  chainFamily: ChainFamily
  chainId: string
  chainName: string
  walletName: string
}): SessionTokenPayload {
  const now = Date.now()
  return {
    address: input.address.trim(),
    normalizedAddress: normalizeAddress(input.chainFamily, input.address),
    chainFamily: input.chainFamily,
    chainId: input.chainId,
    chainName: input.chainName,
    walletName: input.walletName,
    iat: now,
    exp: now + 30 * 24 * 60 * 60 * 1000, // 30 days
  }
}
