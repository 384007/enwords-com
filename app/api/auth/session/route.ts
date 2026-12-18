import { NextResponse } from 'next/server'
import { clearSessionCookies, getAuthenticatedWallet } from '@/lib/server/auth-session'
import { getWalletProfile } from '@/lib/server/storage'

export const dynamic = 'force-dynamic'

export async function GET() {
  const session = await getAuthenticatedWallet()
  if (!session) {
    return NextResponse.json({ user: null }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  }

  const profile = await getWalletProfile(session.profileKey)
  return NextResponse.json(
    {
      user: {
        address: session.address,
        profileKey: session.profileKey,
        chainFamily: session.chainFamily,
        chainId: profile?.chainId ?? session.chainId,
        chainName: profile?.chainName ?? session.chainName,
        walletName: profile?.walletName ?? session.walletName,
        displayName: profile?.displayName ?? null,
      },
    },
    { status: 200, headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { status: 200, headers: { 'Cache-Control': 'no-store' } })
  clearSessionCookies(res)
  return res
}
