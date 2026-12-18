import { NextResponse } from 'next/server'
import { attachNonceCookie, AuthSecretMissingError } from '@/lib/server/auth-session'
import { bytesToHex } from '@/lib/web3/verify'

export const dynamic = 'force-dynamic'

export async function POST() {
  const randomBytes = new Uint8Array(16)
  crypto.getRandomValues(randomBytes)
  const nonce = bytesToHex(randomBytes)
  const now = Date.now()
  const issuedAt = new Date(now).toISOString()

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
      exp: now + 10 * 60 * 1000,
    })
  } catch (err) {
    if (err instanceof AuthSecretMissingError) {
      return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
    }
    throw err
  }

  return res
}
