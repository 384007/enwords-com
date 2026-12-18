import { NextResponse } from 'next/server'
import { z } from 'zod'
import { attachSessionCookie, AuthSecretMissingError, clearNonceCookie, readNonceCookie } from '@/lib/server/auth-session'
import { upsertWalletProfile } from '@/lib/server/storage'
import { resolveChainBadge, type ChainFamily } from '@/lib/web3/chains'
import { makeSessionPayload, verifyWalletLoginSignature } from '@/lib/web3/verify'

export const dynamic = 'force-dynamic'

const VerifySchema = z.object({
  address: z.string().min(16).max(128),
  chainFamily: z.enum([
    'evm',
    'solana',
    'bitcoin',
    'ton',
    'sui',
    'aptos',
    'tron',
    'cosmos',
    'starknet',
    'polkadot',
  ]),
  chainId: z.string().min(1).max(64),
  chainName: z.string().min(1).max(64),
  walletName: z.string().min(1).max(64),
  message: z.string().min(20).max(2048),
  signature: z.string().min(16).max(4096),
  publicKey: z.string().max(512).optional(),
})

export async function POST(request: Request) {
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
  if (!nonceCookie || !message.includes(`Nonce: ${nonceCookie.nonce}`)) {
    return NextResponse.json({ error: 'Login challenge expired. Please try again.' }, { status: 401 })
  }

  const verification = await verifyWalletLoginSignature({
    chainFamily: chainFamily as ChainFamily,
    address,
    message,
    signature,
    publicKey,
  })

  if (!verification.ok) {
    return NextResponse.json({ error: verification.reason || 'Signature verification failed' }, { status: 401 })
  }

  const resolvedChain = resolveChainBadge(chainFamily as ChainFamily, chainId, chainName)
  const profile = await upsertWalletProfile({
    address,
    chainFamily: chainFamily as ChainFamily,
    chainId,
    chainName: resolvedChain.fullName,
    walletName,
  })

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
