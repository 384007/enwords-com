import { NextResponse } from 'next/server'

async function resolveAdminSecret(): Promise<string | null> {
  const fromProcess = process.env.ADMIN_SECRET || process.env.ENWORDS_ADMIN_SECRET
  if (fromProcess && fromProcess.trim().length > 0) return fromProcess.trim()

  try {
    const mod = await import('@opennextjs/cloudflare')
    if (typeof mod.getCloudflareContext === 'function') {
      const ctx = await mod.getCloudflareContext({ async: true })
      const env = (ctx?.env ?? {}) as Record<string, unknown>
      const fromCf =
        (typeof env.ADMIN_SECRET === 'string' && env.ADMIN_SECRET.trim()) ||
        (typeof env.ENWORDS_ADMIN_SECRET === 'string' && env.ENWORDS_ADMIN_SECRET.trim()) ||
        null
      if (fromCf) return fromCf
    }
  } catch {
    // Not running inside Cloudflare Workers context
  }

  // Fail closed in all environments when ADMIN_SECRET is not explicitly configured.
  return null
}

function timingSafeEqualStr(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return diff === 0
}

function extractProvidedAdminSecret(request: Request): string | null {
  const auth = request.headers.get('authorization')?.trim()
  if (auth && /^bearer\s+/i.test(auth)) {
    const token = auth.replace(/^bearer\s+/i, '').trim()
    if (token) return token
  }
  const headerSecret = request.headers.get('x-admin-secret')?.trim()
  return headerSecret || null
}

export async function requireAdminSecret(request: Request): Promise<NextResponse | null> {
  const configured = await resolveAdminSecret()
  if (!configured) {
    return NextResponse.json(
      { error: 'Admin moderation is not configured' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  const provided = extractProvidedAdminSecret(request)
  if (!provided || !timingSafeEqualStr(provided, configured)) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } },
    )
  }

  return null
}
