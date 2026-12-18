import { NextResponse } from 'next/server'
import { z } from 'zod'
import {
  attachSessionCookie,
  AuthSecretMissingError,
  clearNonceCookie,
  hasAuthSecret,
  readNonceCookie,
} from '@/lib/server/auth-session'
import {
  consumeAuthNonce,
  isAuthStorageAvailable,
  StorageUnavailableError,
  upsertWalletProfile,
} from '@/lib/server/storage'
import { resolveChainBadge, SUPPORTED_LOGIN_CHAINS, type ChainFamily } from '@/lib/web3/chains'
import { makeSessionPayload, validateSignInMessageClaims, verifyWalletLoginSignature } from '@/lib/web3/verify'

export const dynamic = 'force-dynamic'

const VerifySchema = z.object({
  address: z.string().min(16).max(128),
  chainFamily: z.enum(SUPPORTED_LOGIN_CHAINS),
  chainId: z.string().min(1).max(64),
  chainName: z.string().min(1).max(64),
  walletName: z.string().min(1).max(64),
  message: z.string().min(20).max(2048),
  signature: z.string().min(16).max(4096),
  publicKey: z.string().max(512).optional(),
})

export async function POST(request: Request) {
  if (!(await hasAuthSecret()) || !(await isAuthStorageAvailable())) {
    return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = VerifySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid wallet login payload' }, { status: 400 })
  }

  const { address, chainFamily, chainId, chainName, walletName, message, signature, publicKey } = parsed.data
  const nonceCookie = await readNonceCookie()
  if (!nonceCookie) {
    return NextResponse.json({ error: 'Login challenge expired. Please try again.' }, { status: 401 })
  }

  const claimsCheck = validateSignInMessageClaims({
    message,
    expectedAddress: address,
    expectedChainFamily: chainFamily as ChainFamily,
    expectedChainId: chainId,
    expectedNonce: nonceCookie.nonce,
  })
  if (!claimsCheck.ok) {
    const res = NextResponse.json({ error: claimsCheck.reason || 'Invalid sign-in message claims' }, { status: 401 })
    clearNonceCookie(res)
    return res
  }

  // Consume nonce before signature check so every login challenge is strictly single-use.
  let nonceConsumed = false
  try {
    nonceConsumed = await consumeAuthNonce(nonceCookie.nonce)
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
    }
    throw err
  }
  if (!nonceConsumed) {
    const res = NextResponse.json({ error: 'Login challenge already used. Please try again.' }, { status: 401 })
    clearNonceCookie(res)
    return res
  }

  const verification = await verifyWalletLoginSignature({
    chainFamily: chainFamily as ChainFamily,
    address,
    message,
    signature,
    publicKey,
  })

  if (!verification.ok) {
    const res = NextResponse.json({ error: verification.reason || 'Signature verification failed' }, { status: 401 })
    clearNonceCookie(res)
    return res
  }

  const resolvedChain = resolveChainBadge(chainFamily as ChainFamily, chainId, chainName)
  let profile
  try {
    profile = await upsertWalletProfile({
      address,
      chainFamily: chainFamily as ChainFamily,
      chainId,
      chainName: resolvedChain.fullName,
      walletName,
    })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
    }
    throw err
  }

  const sessionPayload = makeSessionPayload({
    address: profile.address,
    chainFamily: profile.chainFamily,
    chainId: profile.chainId,
    chainName: profile.chainName,
    walletName: profile.walletName,
  })

  const res = NextResponse.json(
    {
      user: {
        address: profile.address,
        profileKey: profile.key,
        chainFamily: profile.chainFamily,
        chainId: profile.chainId,
        chainName: profile.chainName,
        walletName: profile.walletName,
        displayName: profile.displayName,
        verifiedMode: verification.verifiedMode,
      },
    },
    {
      status: 200,
      headers: { 'Cache-Control': 'no-store' },
    },
  )

  try {
    await attachSessionCookie(res, sessionPayload)
  } catch (err) {
    if (err instanceof AuthSecretMissingError) {
      return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
    }
    throw err
  }
  clearNonceCookie(res)
  return res
}
