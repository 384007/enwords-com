/**
 * Cloudflare Edge Cache API (`caches.default`) wrapper for OpenNext Worker.
 *
 * Checks Cloudflare's local POP cache BEFORE loading OpenNext's middleware
 * and server-function bundles, cutting repeat HTML/redirect/404 requests to
 * sub-millisecond Worker CPU without changing page output or SEO headers.
 */

const TRACKING_PARAMS = new Set([
  'fbclid',
  'gclid',
  'mc_cid',
  'mc_eid',
  'msclkid',
  'utm_campaign',
  'utm_content',
  'utm_medium',
  'utm_source',
  'utm_term',
  'yclid',
])

const BYPASS_PREFIXES = ['/api/', '/admin', '/cms', '/_next/data/']

let openNextModulePromise = null

function getOpenNextWorker() {
  if (!openNextModulePromise) {
    openNextModulePromise = import('../.open-next/worker.js').then((m) => m.default)
  }
  return openNextModulePromise
}

export function isRscRequest(request, url) {
  return (
    request.headers.get('rsc') === '1' ||
    url.searchParams.has('_rsc') ||
    request.headers.has('next-router-state-tree') ||
    request.headers.has('next-router-prefetch') ||
    request.headers.has('next-router-segment-prefetch')
  )
}

export function buildEdgeCacheKey(request) {
  const url = new URL(request.url)
  for (const key of [...url.searchParams.keys()]) {
    if (TRACKING_PARAMS.has(key.toLowerCase())) {
      url.searchParams.delete(key)
    }
  }
  return new Request(url.toString(), { method: 'GET' })
}

export function isCacheEligibleRequest(request, url) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return false
  if (request.headers.has('authorization')) return false
  if (BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) return false
  if (isRscRequest(request, url)) return false
  return true
}

export function prepareCacheableResponse(response) {
  if (response.headers.has('set-cookie')) return null
  const cc = (response.headers.get('cache-control') || '').toLowerCase()

  if (response.status === 200 || response.status === 301 || response.status === 308) {
    if (cc.includes('no-store') || cc.includes('private')) return null
    const headers = new Headers(response.headers)
    // Edge cache keys already exclude RSC requests; keeping Next's multi-header
    // Vary would cause caches.default to miss or refuse caching for browsers/bots.
    headers.set('Vary', 'Accept-Encoding')
    if (!cc || cc.includes('max-age=0')) {
      headers.set('Cache-Control', 'public, max-age=300, s-maxage=86400')
    }
    return new Response(response.clone().body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  }

  if (response.status === 404) {
    const headers = new Headers(response.headers)
    headers.set('Vary', 'Accept-Encoding')
    headers.set('Cache-Control', 'public, max-age=60, s-maxage=3600')
    return new Response(response.clone().body, {
      status: 404,
      statusText: response.statusText,
      headers,
    })
  }

  return null
}

export function formatEdgeHitResponse(cached, method) {
  const headers = new Headers(cached.headers)
  if (cached.status === 404) {
    headers.set('Cache-Control', 'private, no-cache, no-store, max-age=0, must-revalidate')
  }
  headers.set('X-Enwords-Edge-Cache', 'HIT')
  if (!headers.has('CF-Cache-Status')) {
    headers.set('CF-Cache-Status', 'HIT')
  }
  return new Response(method === 'HEAD' ? null : cached.body, {
    status: cached.status,
    statusText: cached.statusText,
    headers,
  })
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const cache = typeof caches !== 'undefined' ? caches.default : null
    const eligible = Boolean(cache) && isCacheEligibleRequest(request, url)
    const cacheKey = eligible ? buildEdgeCacheKey(request) : null

    if (cacheKey) {
      try {
        const cached = await cache.match(cacheKey)
        if (cached) {
          return formatEdgeHitResponse(cached, request.method)
        }
      } catch {
        // Fall through to origin handler if Cache API fails.
      }
    }

    const worker = await getOpenNextWorker()
    const response = await worker.fetch(request, env, ctx)

    if (cacheKey && request.method === 'GET') {
      try {
        const toCache = prepareCacheableResponse(response)
        if (toCache) {
          const putPromise = cache.put(cacheKey, toCache)
          if (ctx && typeof ctx.waitUntil === 'function') {
            ctx.waitUntil(putPromise)
          } else {
            await putPromise
          }
        }
      } catch {
        // Never fail the user response if Cache API write rejects.
      }
    }

    const outHeaders = new Headers(response.headers)
    if (eligible) {
      outHeaders.set('X-Enwords-Edge-Cache', 'MISS')
    }
    return new Response(request.method === 'HEAD' ? null : response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: outHeaders,
    })
  },
}
