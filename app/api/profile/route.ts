import { NextResponse } from 'next/server'
import { z } from 'zod'
import { attachSessionCookie, AuthSecretMissingError, getAuthenticatedWallet } from '@/lib/server/auth-session'
import { StorageUnavailableError, upsertWalletProfile } from '@/lib/server/storage'
import { resolveChainBadge, sanitizeDisplayName } from '@/lib/web3/chains'
import { makeSessionPayload } from '@/lib/web3/verify'

export const dynamic = 'force-dynamic'

const ProfilePatchSchema = z.object({
  displayName: z.string().max(48).optional(),
  chainId: z.string().min(1).max(64).optional(),
  chainName: z.string().min(1).max(64).optional(),
})

export async function PATCH(request: Request) {
  const session = await getAuthenticatedWallet()
  if (!session) {
    return NextResponse.json({ error: 'Wallet login required' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = ProfilePatchSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid profile update' }, { status: 400 })
  }

  const nextChainId = parsed.data.chainId ?? session.chainId
  const nextChainName =
    parsed.data.chainName ?? resolveChainBadge(session.chainFamily, nextChainId, session.chainName).fullName

  const cleanDisplayName =
    parsed.data.displayName !== undefined ? sanitizeDisplayName(parsed.data.displayName) || null : undefined

  let profile
  try {
    profile = await upsertWalletProfile({
      address: session.address,
      chainFamily: session.chainFamily,
      chainId: nextChainId,
      chainName: nextChainName,
      walletName: session.walletName,
      displayName: cleanDisplayName,
    })
  } catch (err) {
    if (err instanceof StorageUnavailableError) {
      return NextResponse.json({ error: 'Profile storage is not configured' }, { status: 503 })
    }
    throw err
  }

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
      },
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  )

  if (parsed.data.chainId || parsed.data.chainName) {
    try {
      await attachSessionCookie(
        res,
        makeSessionPayload({
          address: profile.address,
          chainFamily: profile.chainFamily,
          chainId: profile.chainId,
          chainName: profile.chainName,
          walletName: profile.walletName,
        }),
      )
    } catch (err) {
      if (err instanceof AuthSecretMissingError) {
        return NextResponse.json({ error: 'Authentication service is not configured' }, { status: 503 })
      }
      throw err
    }
  }

  return res
}
