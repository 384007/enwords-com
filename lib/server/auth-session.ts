import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { walletProfileKey } from '@/lib/web3/chains'
import {
  base64UrlDecode,
  base64UrlEncode,
  bytesToHex,
  type NonceTokenPayload,
  type SessionTokenPayload,
} from '@/lib/web3/verify'

export const SESSION_COOKIE_NAME = 'enwords_web3_session'
export const SESSION_HINT_COOKIE_NAME = 'enwords_has_session'
export const NONCE_COOKIE_NAME = 'enwords_web3_nonce'

export type AuthenticatedWallet = SessionTokenPayload & {
  profileKey: string
}

declare global {
  var __enwordsDevAuthSecret: string | undefined
}

async function resolveAuthSecret(): Promise<string | null> {
  const fromProcess = process.env.AUTH_SECRET || process.env.ENWORDS_AUTH_SECRET
  if (fromProcess) return fromProcess

  try {
    const mod = await import('@opennextjs/cloudflare')
    if (typeof mod.getCloudflareContext === 'function') {
      const ctx = await mod.getCloudflareContext({ async: true })
      const env = (ctx?.env ?? {}) as Record<string, unknown>
      const fromCf =
        (typeof env.AUTH_SECRET === 'string' && env.AUTH_SECRET) ||
        (typeof env.ENWORDS_AUTH_SECRET === 'string' && env.ENWORDS_AUTH_SECRET) ||
        null
      if (fromCf) return fromCf
    }
  } catch {
    // Not running inside Cloudflare Workers context
  }

  if (process.env.NODE_ENV !== 'production') {
    if (!globalThis.__enwordsDevAuthSecret) {
      const buf = new Uint8Array(32)
      crypto.getRandomValues(buf)
      globalThis.__enwordsDevAuthSecret = bytesToHex(buf)
    }
    return globalThis.__enwordsDevAuthSecret
  }

  return null
}

function toArrayBuffer(u8: Uint8Array): ArrayBuffer {
  return u8.buffer.slice(u8.byteOffset, u8.byteOffset + u8.byteLength) as ArrayBuffer
}

async function hmacSha256(payload: string, secret: string): Promise<string> {
  const secretBytes = new TextEncoder().encode(secret)
  const key = await crypto.subtle.importKey(
    'raw',
    toArrayBuffer(secretBytes),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, toArrayBuffer(new TextEncoder().encode(payload)))
  return base64UrlEncode(new Uint8Array(sig))
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

export class AuthSecretMissingError extends Error {
  constructor() {
    super('AUTH_SECRET is not configured')
  }
}

export async function hasAuthSecret(): Promise<boolean> {
  return (await resolveAuthSecret()) !== null
}

export async function signTokenPayload<T extends object>(data: T): Promise<string> {
  const secret = await resolveAuthSecret()
  if (!secret) throw new AuthSecretMissingError()
  const json = JSON.stringify(data)
  const encoded = base64UrlEncode(new TextEncoder().encode(json))
  const sig = await hmacSha256(encoded, secret)
  return `${encoded}.${sig}`
}

export async function verifyTokenPayload<T>(token: string | undefined | null): Promise<T | null> {
  if (!token) return null
  const secret = await resolveAuthSecret()
  if (!secret) return null
  const dot = token.indexOf('.')
  if (dot <= 0) return null
  const encoded = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = await hmacSha256(encoded, secret)
  if (!timingSafeEqualStr(sig, expected)) return null
  const bytes = base64UrlDecode(encoded)
  if (!bytes) return null
  try {
    return JSON.parse(new TextDecoder().decode(bytes)) as T
  } catch {
    return null
  }
}

export async function getAuthenticatedWallet(): Promise<AuthenticatedWallet | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value
  const payload = await verifyTokenPayload<SessionTokenPayload>(raw)
  if (!payload || !payload.address || !payload.chainFamily) return null
  if (typeof payload.exp === 'number' && payload.exp < Date.now()) return null
  return {
    ...payload,
    profileKey: walletProfileKey(payload.chainFamily, payload.address),
  }
}

export async function readNonceCookie(): Promise<NonceTokenPayload | null> {
  const cookieStore = await cookies()
  const raw = cookieStore.get(NONCE_COOKIE_NAME)?.value
  const payload = await verifyTokenPayload<NonceTokenPayload>(raw)
  if (!payload || !payload.nonce) return null
  if (typeof payload.exp === 'number' && payload.exp < Date.now()) return null
  return payload
}

export async function attachSessionCookie(res: NextResponse, session: SessionTokenPayload) {
  const token = await signTokenPayload(session)
  const secure = process.env.NODE_ENV === 'production'
  const maxAge = 30 * 24 * 60 * 60
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge,
  })
  res.cookies.set({
    name: SESSION_HINT_COOKIE_NAME,
    value: '1',
    httpOnly: false,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge,
  })
}

export async function attachNonceCookie(res: NextResponse, noncePayload: NonceTokenPayload) {
  const token = await signTokenPayload(noncePayload)
  res.cookies.set({
    name: NONCE_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 10 * 60,
  })
}

export function clearSessionCookies(res: NextResponse) {
  const secure = process.env.NODE_ENV === 'production'
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 0,
  })
  res.cookies.set({
    name: SESSION_HINT_COOKIE_NAME,
    value: '',
    httpOnly: false,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: 0,
  })
}

export function clearNonceCookie(res: NextResponse) {
  res.cookies.set({
    name: NONCE_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
}
