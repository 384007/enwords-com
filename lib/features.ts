/**
 * Feature flags for community capabilities.
 * Comments are OFF by default until D1 binding, rate limiting, default-pending
 * moderation, and moderation endpoints are deployed.
 */
export function isCommentsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_COMMENTS === 'true'
}
