import { NextResponse } from 'next/server'
import { attachNonceCookie, AuthSecretMissingError, hasAuthSecret } from '@/lib/server/auth-session'
import { isAuthStorageAvailable, issueAuthNonce, StorageUnavailableError } from '@/lib/server/storage'
import { bytesToHex } from '@/lib/web3/verify'

export const dynamic = 'force-dynamic'

export async function POST() {
  if (!(await hasAuthSecret()) || !(await isAuthStorageAvailable())) {
    return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
  }

  const randomBytes = new Uint8Array(16)
  crypto.getRandomValues(randomBytes)
  const nonce = bytesToHex(randomBytes)
  const now = Date.now()
  const expiresAtMs = now + 10 * 60 * 1000
  const issuedAt = new Date(now).toISOString()

  try {
    await issueAuthNonce(nonce, expiresAtMs, now)
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
    }
    throw err
  }

  const res = NextResponse.json(
    { nonce, issuedAt },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    },
  )

  try {
    await attachNonceCookie(res, {
      nonce,
      iat: now,
      exp: expiresAtMs,
    })
  } catch (err) {
    if (err instanceof AuthSecretMissingError) {
      return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
    }
    throw err
  }

  return res
}
