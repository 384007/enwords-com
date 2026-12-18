import { NextResponse } from 'next/server'
import { z } from 'zod'
import { attachSessionCookie, getAuthenticatedWallet } from '@/lib/server/auth-session'
import { upsertWalletProfile } from '@/lib/server/storage'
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

  const profile = await upsertWalletProfile({
    address: session.address,
    chainFamily: session.chainFamily,
    chainId: nextChainId,
    chainName: nextChainName,
    walletName: session.walletName,
    displayName: cleanDisplayName,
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
      },
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  )

  if (parsed.data.chainId || parsed.data.chainName) {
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
  }

  return res
}
